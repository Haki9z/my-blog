import { createHash } from "node:crypto";
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, relative, resolve } from "node:path";
import {
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import sharp from "sharp";

const ROOT_DIR = process.cwd();
const CONTENT_DIR = resolve(ROOT_DIR, "src", "content");
const SCAN_DIRS = [
  resolve(CONTENT_DIR, "posts"),
  resolve(CONTENT_DIR, "pages"),
];

const SUPPORTED_EXTS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".avif",
  ".svg",
  ".bmp",
  ".tiff",
  ".tif",
  ".ico",
]);

const WEBP_CONVERTIBLE_EXTS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".bmp",
  ".tiff",
  ".tif",
]);

const CONTENT_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".bmp": "image/bmp",
  ".tiff": "image/tiff",
  ".tif": "image/tiff",
  ".ico": "image/x-icon",
};

const CACHE_CONTROL = "public, max-age=31536000, immutable";

function log(message = "") {
  process.stdout.write(`${message}\n`);
}

function warn(message) {
  process.stderr.write(`[warn] ${message}\n`);
}

function fail(message) {
  process.stderr.write(`[error] ${message}\n`);
  process.exit(1);
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

function printHelp() {
  log(`Usage: node scripts/sync-images.mjs [options]

Scan local images referenced in src/content/posts and src/content/pages,
optimize them to WebP (when smaller), upload them to Cloudflare R2,
rewrite Markdown/MDX links to your R2 custom domain, and clean up uploaded
local image files.

Options:
  --dry-run      Preview detected images, sizes, and target URLs without
                 uploading or modifying any files.
  --keep-local   Upload images and rewrite links, but keep local image files.
  --no-webp      Upload original image files without converting to WebP.
  -h, --help     Show this help message.

Environment variables (loaded from .env / .env.local if present):
  R2_ACCOUNT_ID          Cloudflare Account ID
  R2_ACCESS_KEY_ID       R2 S3 API Access Key ID
  R2_SECRET_ACCESS_KEY   R2 S3 API Secret Access Key
  R2_BUCKET_NAME         R2 Bucket Name
  R2_PUBLIC_BASE_URL     Custom domain base URL (e.g. https://img.example.com)
  R2_KEY_PREFIX          Optional key prefix in bucket (default: blog)`);
}

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const raw = readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;

    const key = trimmed.slice(0, eqIndex).trim();
    if (!key || process.env[key] !== undefined) continue;

    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

function parseArgs(argv) {
  const options = {
    dryRun: false,
    keepLocal: false,
    noWebp: false,
    help: false,
  };

  for (const arg of argv) {
    if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--keep-local") options.keepLocal = true;
    else if (arg === "--no-webp") options.noWebp = true;
    else if (arg === "-h" || arg === "--help") options.help = true;
    else fail(`Unknown option: ${arg}. Run with --help to see usage.`);
  }

  return options;
}

function readConfig(dryRun) {
  loadEnvFile(resolve(ROOT_DIR, ".env.local"));
  loadEnvFile(resolve(ROOT_DIR, ".env"));

  const accountId = process.env.R2_ACCOUNT_ID?.trim() ?? "";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() ?? "";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() ?? "";
  const bucketName = process.env.R2_BUCKET_NAME?.trim() ?? "";
  const rawBaseUrl = process.env.R2_PUBLIC_BASE_URL?.trim() ?? "";
  const rawPrefix = process.env.R2_KEY_PREFIX?.trim() ?? "blog";

  const missing = [];
  if (!accountId) missing.push("R2_ACCOUNT_ID");
  if (!accessKeyId) missing.push("R2_ACCESS_KEY_ID");
  if (!secretAccessKey) missing.push("R2_SECRET_ACCESS_KEY");
  if (!bucketName) missing.push("R2_BUCKET_NAME");
  if (!rawBaseUrl) missing.push("R2_PUBLIC_BASE_URL");

  if (!dryRun && missing.length > 0) {
    fail(
      `Missing required R2 environment variables: ${missing.join(", ")}.\n` +
        `Copy .env.example to .env and fill in your Cloudflare R2 credentials.`
    );
  }

  const publicBaseUrl = (rawBaseUrl || "https://img.example.com").replace(
    /\/+$/,
    ""
  );

  if (rawBaseUrl && !/^https?:\/\/[^/\s]+/i.test(publicBaseUrl)) {
    fail(
      `Invalid R2_PUBLIC_BASE_URL: "${rawBaseUrl}". Expected an http(s):// URL.`
    );
  }

  const keyPrefix = rawPrefix.replace(/^\/+|\/+$/g, "");

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl,
    keyPrefix,
    hasCompleteCredentials: missing.length === 0,
  };
}

function collectMarkdownFiles(dir, results = []) {
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      collectMarkdownFiles(fullPath, results);
    } else if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

function isRemoteOrSpecialTarget(target) {
  return /^(https?:|data:|blob:|mailto:|\/\/|#)/i.test(target);
}

function safeDecodeURIComponent(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function isInsideDir(childPath, parentDir) {
  const rel = relative(parentDir, childPath);
  return rel !== "" && !rel.startsWith("..") && !rel.includes(":\\");
}

function resolveLocalImage(mdFile, rawTarget) {
  const trimmed = rawTarget.trim();
  if (!trimmed || isRemoteOrSpecialTarget(trimmed)) return null;

  const unwrapped =
    trimmed.startsWith("<") && trimmed.endsWith(">")
      ? trimmed.slice(1, -1).trim()
      : trimmed;

  if (!unwrapped || isRemoteOrSpecialTarget(unwrapped)) return null;

  const hashIdx = unwrapped.indexOf("#");
  const queryIdx = unwrapped.indexOf("?");
  let cutIdx = unwrapped.length;
  if (hashIdx !== -1 && hashIdx < cutIdx) cutIdx = hashIdx;
  if (queryIdx !== -1 && queryIdx < cutIdx) cutIdx = queryIdx;

  const pathPart = unwrapped.slice(0, cutIdx);
  const suffixPart = hashIdx !== -1 ? unwrapped.slice(hashIdx) : "";
  const decodedPath = safeDecodeURIComponent(pathPart);

  // Skip root-relative public assets like /default-og.jpg
  if (decodedPath.startsWith("/")) return null;

  const absPath = resolve(dirname(mdFile), decodedPath);
  const ext = extname(absPath).toLowerCase();

  if (!SUPPORTED_EXTS.has(ext)) return null;
  if (!isInsideDir(absPath, CONTENT_DIR)) return null;

  if (!existsSync(absPath)) {
    warn(
      `Referenced local image not found: ${relative(ROOT_DIR, mdFile)} -> ${rawTarget}`
    );
    return null;
  }

  return { absPath, suffixPart };
}

function splitOutsideInlineCode(line, replacer) {
  let result = "";
  let i = 0;

  while (i < line.length) {
    if (line[i] === "`") {
      let ticks = 0;
      while (i + ticks < line.length && line[i + ticks] === "`") ticks++;
      const delimiter = "`".repeat(ticks);
      const closeIdx = line.indexOf(delimiter, i + ticks);
      if (closeIdx !== -1) {
        result += line.slice(i, closeIdx + ticks);
        i = closeIdx + ticks;
        continue;
      }
      result += line.slice(i);
      break;
    }

    const nextTick = line.indexOf("`", i);
    const segmentEnd = nextTick === -1 ? line.length : nextTick;
    result += replacer(line.slice(i, segmentEnd));
    i = segmentEnd;
  }

  return result;
}

function replaceMarkdownImagesInSegment(segment, onTarget) {
  let output = "";
  let pos = 0;

  while (pos < segment.length) {
    const start = segment.indexOf("![", pos);
    if (start === -1) {
      output += segment.slice(pos);
      break;
    }

    // Find closing ] of alt text (supporting escaped characters)
    let altEnd = start + 2;
    while (altEnd < segment.length) {
      if (segment[altEnd] === "\\" && altEnd + 1 < segment.length) {
        altEnd += 2;
        continue;
      }
      if (segment[altEnd] === "]") break;
      altEnd++;
    }

    if (altEnd >= segment.length || segment[altEnd + 1] !== "(") {
      output += segment.slice(pos, start + 2);
      pos = start + 2;
      continue;
    }

    const innerStart = altEnd + 2;
    let i = innerStart;
    while (i < segment.length && /\s/.test(segment[i])) i++;

    let targetStart = i;
    let targetEnd = i;
    let closeParen = -1;

    if (segment[i] === "<") {
      const angleClose = segment.indexOf(">", i + 1);
      if (angleClose !== -1) {
        targetEnd = angleClose + 1;
        closeParen = segment.indexOf(")", targetEnd);
      }
    } else {
      let parenDepth = 0;
      while (i < segment.length) {
        const ch = segment[i];
        if (ch === "\\" && i + 1 < segment.length) {
          i += 2;
          continue;
        }
        if (ch === "(") {
          parenDepth++;
        } else if (ch === ")") {
          if (parenDepth === 0) {
            targetEnd = i;
            closeParen = i;
            break;
          }
          parenDepth--;
        } else if (/\s/.test(ch) && parenDepth === 0) {
          targetEnd = i;
          closeParen = segment.indexOf(")", i);
          break;
        }
        i++;
      }
    }

    if (closeParen === -1) {
      output += segment.slice(pos, innerStart);
      pos = innerStart;
      continue;
    }

    const rawTarget = segment.slice(targetStart, targetEnd);
    const trailingPart = segment.slice(targetEnd, closeParen);
    const replacement = onTarget(rawTarget);

    output += segment.slice(pos, targetStart);
    output += replacement ?? rawTarget;
    output += trailingPart;
    output += ")";
    pos = closeParen + 1;
  }

  return output;
}

function replaceHtmlImagesInSegment(segment, onTarget) {
  return segment.replace(
    /(<img\b[^>]*?\bsrc\s*=\s*)(["'])([^"']+)\2/gi,
    (fullMatch, prefix, quote, rawTarget) => {
      const replacement = onTarget(rawTarget);
      if (!replacement) return fullMatch;
      return `${prefix}${quote}${replacement}${quote}`;
    }
  );
}

function transformMarkdownContent(content, mdFile, resolveReplacement) {
  const eol = content.includes("\r\n") ? "\r\n" : "\n";
  const lines = content.split(/\r?\n/);

  let inFrontmatter = lines[0]?.trim() === "---";
  let fenceChar = "";
  let fenceLen = 0;
  let changed = false;

  const updatedLines = lines.map((line, index) => {
    if (inFrontmatter) {
      if (index > 0 && line.trim() === "---") {
        inFrontmatter = false;
        return line;
      }
      const ogMatch = line.match(
        /^(\s*ogImage\s*:\s*)(["']?)([^"'\r\n]+?)\2(\s*)$/
      );
      if (ogMatch) {
        const [, prefix, quote, rawTarget, trailing] = ogMatch;
        const resolved = resolveLocalImage(mdFile, rawTarget);
        if (resolved) {
          const replacement = resolveReplacement(resolved);
          if (replacement && replacement !== rawTarget) {
            changed = true;
            const q = quote || '"';
            return `${prefix}${q}${replacement}${q}${trailing}`;
          }
        }
      }
      return line;
    }

    const trimmed = line.trimStart();
    if (!fenceChar) {
      const openFence = trimmed.match(/^(`{3,}|~{3,})/);
      if (openFence) {
        fenceChar = openFence[1][0];
        fenceLen = openFence[1].length;
        return line;
      }
    } else {
      const closeRegex = new RegExp(`^${fenceChar}{${fenceLen},}\\s*$`);
      if (closeRegex.test(trimmed)) {
        fenceChar = "";
        fenceLen = 0;
      }
      return line;
    }

    const onTarget = rawTarget => {
      const resolved = resolveLocalImage(mdFile, rawTarget);
      if (!resolved) return null;
      const replacement = resolveReplacement(resolved);
      if (replacement && replacement !== rawTarget) {
        changed = true;
        return replacement;
      }
      return null;
    };

    return splitOutsideInlineCode(line, segment => {
      const afterMd = replaceMarkdownImagesInSegment(segment, onTarget);
      return replaceHtmlImagesInSegment(afterMd, onTarget);
    });
  });

  return {
    changed,
    content: updatedLines.join(eol),
  };
}

async function prepareImageAsset(absPath, config, noWebp) {
  const originalBuffer = readFileSync(absPath);
  const originalExt = extname(absPath).toLowerCase();

  let finalBuffer = originalBuffer;
  let finalExt = originalExt;
  let converted = false;

  if (!noWebp && WEBP_CONVERTIBLE_EXTS.has(originalExt)) {
    const webpBuffer = await sharp(originalBuffer)
      .webp({ quality: 88, effort: 4 })
      .toBuffer();

    if (webpBuffer.length < originalBuffer.length) {
      finalBuffer = webpBuffer;
      finalExt = ".webp";
      converted = true;
    }
  }

  const hash = createHash("sha256")
    .update(finalBuffer)
    .digest("hex")
    .slice(0, 16);

  const objectKey = config.keyPrefix
    ? `${config.keyPrefix}/${hash}${finalExt}`
    : `${hash}${finalExt}`;

  const publicUrl = `${config.publicBaseUrl}/${objectKey}`;
  const contentType = CONTENT_TYPES[finalExt] ?? "application/octet-stream";

  return {
    absPath,
    originalSize: originalBuffer.length,
    finalSize: finalBuffer.length,
    finalBuffer,
    finalExt,
    converted,
    objectKey,
    publicUrl,
    contentType,
  };
}

async function objectExistsInR2(s3, bucketName, key) {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: bucketName, Key: key }));
    return true;
  } catch (err) {
    const status = err?.$metadata?.httpStatusCode;
    if (
      status === 404 ||
      err?.name === "NotFound" ||
      err?.name === "NoSuchKey"
    ) {
      return false;
    }
    throw err;
  }
}

async function uploadToR2(s3, bucketName, asset) {
  const exists = await objectExistsInR2(s3, bucketName, asset.objectKey);
  if (exists) return "skipped";

  await s3.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: asset.objectKey,
      Body: asset.finalBuffer,
      ContentType: asset.contentType,
      CacheControl: CACHE_CONTROL,
    })
  );

  return "uploaded";
}

function pruneEmptyDirs(startDir, stopDir) {
  let current = startDir;
  while (
    current !== stopDir &&
    isInsideDir(current, stopDir) &&
    existsSync(current)
  ) {
    const entries = readdirSync(current);
    if (entries.length > 0) break;
    rmdirSync(current);
    current = dirname(current);
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const config = readConfig(options.dryRun);
  const mdFiles = SCAN_DIRS.flatMap(dir => collectMarkdownFiles(dir));

  // Pass 1: Discover all referenced local image files across all posts/pages
  const discoveredFiles = new Set();
  const fileReferences = new Map();

  for (const mdFile of mdFiles) {
    const content = readFileSync(mdFile, "utf8");
    const refsInFile = new Set();

    transformMarkdownContent(content, mdFile, resolved => {
      discoveredFiles.add(resolved.absPath);
      refsInFile.add(resolved.absPath);
      return null;
    });

    if (refsInFile.size > 0) {
      fileReferences.set(mdFile, refsInFile);
    }
  }

  if (discoveredFiles.size === 0) {
    log("No local images found in src/content/posts or src/content/pages.");
    return;
  }

  log(
    `${options.dryRun ? "[dry-run] " : ""}Found ${discoveredFiles.size} local image(s) across ${fileReferences.size} Markdown file(s).`
  );

  if (options.dryRun && !config.hasCompleteCredentials) {
    log(
      `[dry-run] .env is not configured yet; previewing URLs with ${config.publicBaseUrl}`
    );
  }

  // Pass 2: Optimize images & upload to Cloudflare R2
  const s3 = options.dryRun
    ? null
    : new S3Client({
        region: "auto",
        endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: config.accessKeyId,
          secretAccessKey: config.secretAccessKey,
        },
        requestChecksumCalculation: "WHEN_REQUIRED",
        responseChecksumValidation: "WHEN_REQUIRED",
      });

  const assetMap = new Map();
  let totalOriginalBytes = 0;
  let totalFinalBytes = 0;
  let uploadedCount = 0;
  let skippedCount = 0;

  const sortedPaths = [...discoveredFiles].sort((a, b) => a.localeCompare(b));

  for (const absPath of sortedPaths) {
    const asset = await prepareImageAsset(absPath, config, options.noWebp);
    assetMap.set(absPath, asset);

    totalOriginalBytes += asset.originalSize;
    totalFinalBytes += asset.finalSize;

    const relLocal = relative(ROOT_DIR, absPath).replace(/\\/g, "/");
    const savings =
      asset.originalSize > 0
        ? Math.round((1 - asset.finalSize / asset.originalSize) * 100)
        : 0;
    const sizeSummary = asset.converted
      ? `${formatBytes(asset.originalSize)} -> ${formatBytes(asset.finalSize)} (-${savings}% WebP)`
      : `${formatBytes(asset.originalSize)}`;

    if (options.dryRun) {
      log(`  [preview] ${relLocal}`);
      log(`            ${sizeSummary} => ${asset.publicUrl}`);
    } else {
      const status = await uploadToR2(s3, config.bucketName, asset);
      if (status === "uploaded") uploadedCount++;
      else skippedCount++;

      log(`  [${status}] ${relLocal}`);
      log(`            ${sizeSummary} => ${asset.publicUrl}`);
    }
  }

  const totalSavings =
    totalOriginalBytes > 0
      ? Math.round((1 - totalFinalBytes / totalOriginalBytes) * 100)
      : 0;

  if (options.dryRun) {
    log("");
    log(
      `[dry-run] Total: ${formatBytes(totalOriginalBytes)} -> ${formatBytes(totalFinalBytes)} (-${totalSavings}%). No files were modified.`
    );
    return;
  }

  // Pass 3: Rewrite Markdown files with R2 URLs
  let updatedFilesCount = 0;
  for (const mdFile of fileReferences.keys()) {
    const originalContent = readFileSync(mdFile, "utf8");
    const { changed, content } = transformMarkdownContent(
      originalContent,
      mdFile,
      resolved => {
        const asset = assetMap.get(resolved.absPath);
        if (!asset) return null;
        return `${asset.publicUrl}${resolved.suffixPart}`;
      }
    );

    if (changed) {
      writeFileSync(mdFile, content, "utf8");
      updatedFilesCount++;
      log(`  [updated] ${relative(ROOT_DIR, mdFile).replace(/\\/g, "/")}`);
    }
  }

  // Pass 4: Safely delete local images that are no longer referenced anywhere
  let deletedCount = 0;
  if (!options.keepLocal) {
    const stillReferenced = new Set();
    for (const mdFile of mdFiles) {
      const content = readFileSync(mdFile, "utf8");
      transformMarkdownContent(content, mdFile, resolved => {
        stillReferenced.add(resolved.absPath);
        return null;
      });
    }

    for (const absPath of sortedPaths) {
      if (stillReferenced.has(absPath)) {
        warn(
          `Skipped deleting ${relative(ROOT_DIR, absPath)} because it is still referenced.`
        );
        continue;
      }

      if (existsSync(absPath)) {
        unlinkSync(absPath);
        deletedCount++;
        const stopDir = SCAN_DIRS.find(dir => isInsideDir(absPath, dir));
        if (stopDir) {
          pruneEmptyDirs(dirname(absPath), stopDir);
        }
      }
    }
  }

  log("");
  log(
    `Done! Uploaded: ${uploadedCount}, Skipped (already in R2): ${skippedCount}, Updated posts: ${updatedFilesCount}, Removed local images: ${deletedCount}.`
  );
  log(
    `Size: ${formatBytes(totalOriginalBytes)} -> ${formatBytes(totalFinalBytes)} (-${totalSavings}%).`
  );
}

main().catch(err => {
  fail(err instanceof Error ? err.message : String(err));
});
