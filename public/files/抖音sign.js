window = globalThis;
window.registToGlobal = function (name, fn) {
  window[name] = fn;
};
location = {};
document = {};
location.href = 'https://www.douyin.com/user/MS4wLjABAAAAIvVT4G_eVKhhrHvkKk6JxgKwUSwJ71bKXYsgxRErZwTnSt3K0Ahd5U_ygNzq7R3M?from_tab_name=main';
document.cookie = '你的cookie';
window.CryptoJS = require("crypto-js");
function get_proxy(proxy_array) {
    for(var i=0; i<proxy_array.length; i++){
        handler = '{\n' +
            '    get: function(target, property, receiver) {\n' +
            '        console.log("方法:", "get  ", "对象:", ' +
            '"' + proxy_array[i] + '" ,' +
            '"  属性:", property, ' +
            '"  属性类型:", ' + 'typeof property, ' +
            // '"  属性值:", ' + 'target[property], ' +
            '"  属性值类型:", typeof target[property]);\n' +
            '        return target[property];\n' +
            '    },\n' +
            '    set: function(target, property, value, receiver) {\n' +
            '        console.log("方法:", "set  ", "对象:", ' +
            '"' + proxy_array[i] + '" ,' +
            '"  属性:", property, ' +
            '"  属性类型:", ' + 'typeof property, ' +
            // '"  属性值:", ' + 'target[property], ' +
            '"  属性值类型:", typeof target[property]);\n' +
            '        return Reflect.set(...arguments);\n' +
            '    }\n' +
            '}'
        eval('try{\n' + proxy_array[i] + ';\n'
        + proxy_array[i] + '=new Proxy(' + proxy_array[i] + ', ' + handler + ')}catch (e) {\n' + proxy_array[i] + '={};\n'
        + proxy_array[i] + '=new Proxy(' + proxy_array[i] + ', ' + handler + ')}')
    }
}
proxy_array = ['window', 'document', 'location', 'navigator', 'history','screen']
get_proxy(proxy_array)


!(function (e, b, d) {
  function c(e, b) {
    var d = parseInt(e.slice(b, b + 2), 16);
    return d >>> 7 == 0
      ? [1, d]
      : d >>> 6 == 2
        ? ((d = (63 & d) << 8), [2, (d += parseInt(e.slice(b + 2, b + 4), 16))])
        : ((d = (63 & d) << 16),
          [3, (d += parseInt(e.slice(b + 2, b + 6), 16))]);
  }
  var f,
    a = 0,
    t = [],
    n = [];
  for (f = 0; f < 4; ++f)
    a += (3 & parseInt(e.slice(8 + 2 * f, 10 + 2 * f), 16)) << (2 * f);
  var r = parseInt(e.slice(16, 24), 16),
    o = 2 * parseInt(e.slice(32, 40), 16);
  for (f = 40; f < o + 40; f += 2) t.push(parseInt(e.slice(f, f + 2), 16));
  var i = o + 40,
    u = parseInt(e.slice(i, i + 4), 16);
  for (i += 4, f = 0; f < u; ++f) {
    var s = c(e, i);
    i += 2 * s[0];
    for (var l = "", p = 0; p < s[1]; ++p) {
      var v = c(e, i);
      ((l += String.fromCharCode(a ^ v[1])), (i += 2 * v[0]));
    }
    n.push(l);
  }
  console.log("字符串常量表为：", n);
  ((b.p = null),
    (function e(b, d, c, f, a) {
      var r,
        o,
        i,
        u,
        s,
        l = -1,
        p = [],
        v = [0, null],
        y = null,
        h = [d];
      for (o = Math.min(d.length, c), i = 0; i < o; ++i) h.push(d[i]);
      h.p = f;
      for (var g = []; ; )
        try {
          switch (t[b++]) {
            case 32:
              p[++l] = null;
              break;
            case 18:
              ((r = t[b++]), (p[++l] = (r << 24) >> 24));
              break;
            case 55:
              ((r = (t[b] << 8) + t[b + 1]),
                (b += 2),
                (p[++l] = (r << 16) >> 16));
              break;
            case 22:
              ((r = ((r = ((r = t[b++]) << 8) + t[b++]) << 8) + t[b++]),
                (p[++l] = (r << 8) + t[b++]));
              break;
            case 54:
              ((r = (t[b] << 8) + t[b + 1]), (b += 2), (p[++l] = n[r]));
              break;
            case 62:
              p[++l] = void 0;
              break;
            case 63:
              ((r = (t[b] << 8) + t[b + 1]),
                (b += 2),
                (l = l - r + 1),
                (o = p.slice(l, l + r)),
                (p[l] = o));
              break;
            case 41:
              p[++l] = {};
              break;
            case 47:
              ((r = (t[b] << 8) + t[b + 1]),
                (b += 2),
                (o = n[r]),
                (i = p[l--]),
                (p[l][o] = i));
              break;
            case 64:
              for (o = t[b++], i = t[b++], u = h; o > 0; --o) u = u.p;
              p[++l] = u[i];
              break;
            case 40:
              ((r = (t[b] << 8) + t[b + 1]),
                (b += 2),
                (o = n[r]),
                (p[l] = p[l][o]));
              break;
            case 56:
              ((o = p[l--]), (p[l] = p[l][o]));
              break;
            case 46:
              for (o = t[b++], i = t[b++], u = h; o > 0; --o) u = u.p;
              u[i] = p[l--];
              break;
            case 27:
              ((r = (t[b] << 8) + t[b + 1]),
                (b += 2),
                (o = n[r]),
                (i = p[l--]),
                (u = p[l--]),
                (i[o] = u));
              break;
            case 9:
              ((o = p[l--]), (i = p[l--]), (u = p[l--]), (i[o] = u));
              break;
            case 61:
              for (o = t[b++], i = t[b++], u = h, u = h; o > 0; --o) u = u.p;
              ((p[++l] = u), (p[++l] = i));
              break;
            case 29:
              ((o = p[l--]), (p[l] += o));
              break;
            case 30:
              ((o = p[l--]), (p[l] /= o));
              break;
            case 44:
              p[l] = -p[l];
              break;
            case 17:
              ((o = p[l--]), (p[l] = p[l] === o));
              break;
            case 68:
              ((o = p[l--]), (p[l] = p[l] !== o));
              break;
            case 31:
              p[l] = !p[l];
              break;
            case 8:
              ((r = ((r = (t[b] << 8) + t[b + 1]) << 16) >> 16),
                (b += 2),
                p[l] ? (b += r) : --l);
              break;
            case 33:
              ((o = p[l--]), ((i = p[l--])[o] = p[l]));
              break;
            case 43:
              p[l] = typeof p[l];
              break;
            case 5:
              ((r = t[b++]),
                (o = p[l--]),
                ((i = function e() {
                  var b = e._v;
                  return (0, e._u)(b[0], arguments, b[1], b[2], this);
                })._v = [o, r, h]),
                (i._u = e),
                (p[++l] = i));
              break;
            case 51:
              ((r = ((r = (t[b] << 8) + t[b + 1]) << 16) >> 16),
                (b += 2),
                ((o = g[g.length - 1])[1] = b + r));
              break;
            case 13:
              ((r = ((r = (t[b] << 8) + t[b + 1]) << 16) >> 16),
                (b += 2),
                (o = g[g.length - 1]) && !o[1]
                  ? ((o[0] = 3), o.push(b))
                  : g.push([1, 0, b]),
                (b += r));
              break;
            case 10:
              ((r = ((r = (t[b] << 8) + t[b + 1]) << 16) >> 16),
                (b += 2),
                g.push([2, 0, b]),
                (b += r));
              break;
            case 58:
              if (((i = (o = g.pop())[0]), (u = v[0]), 1 === i)) b = o[1];
              else if (0 === i)
                if (0 === u) b = o[1];
                else {
                  if (1 !== u) throw v[1];
                  if (!y) return v[1];
                  ((b = y[1]),
                    (a = y[2]),
                    (h = y[3]),
                    (g = y[4]),
                    (p[++l] = v[1]),
                    (v = [0, null]),
                    (y = y[0]));
                }
              else ((b = o[2]), (o[0] = 0), g.push(o));
              break;
            case 37:
              for (o = p[l--], i = null; (u = g.pop()); )
                if (2 === u[0] || 3 === u[0]) {
                  i = u;
                  break;
                }
              if (i) ((v = [1, o]), (b = i[2]), (i[0] = 0), g.push(i));
              else {
                if (!y) return o;
                ((b = y[1]),
                  (a = y[2]),
                  (h = y[3]),
                  (g = y[4]),
                  (p[++l] = o),
                  (v = [0, null]),
                  (y = y[0]));
              }
              break;
            case 25:
              ((l -= r = t[b++]),
                (i = p.slice(l + 1, l + r + 1)),
                (o = p[l--]),
                (u = p[l--]),
                o._u === e
                  ? ((o = o._v),
                    (y = [y, b, a, h, g]),
                    (b = o[0]),
                    null == u &&
                      (u = (function () {
                        return this;
                      })()),
                    (a = u),
                    ((h = [i].concat(i)).length = Math.min(o[1], r) + 1),
                    (h.p = o[2]),
                    (g = []))
                  : ((s = o.apply(u, i)), (p[++l] = s)));
              break;
            case 21:
              for (r = t[b++], u = [void 0], s = r; s > 0; --s) u[s] = p[l--];
              ((i = p[l--]),
                (s = new (o = Function.bind.apply(i, u))()),
                (p[++l] = s));
              break;
            case 42:
              b += 2 + (r = ((r = (t[b] << 8) + t[b + 1]) << 16) >> 16);
              break;
            case 12:
              ((r = ((r = (t[b] << 8) + t[b + 1]) << 16) >> 16),
                (b += 2),
                (o = p[l--]) || (b += r));
              break;
            case 53:
              --l;
              break;
            case 50:
              ((o = p[l]), (p[++l] = o));
              break;
            default:
              throw new Error("ioe");
          }
        } catch (e) {
          for (v = [0, null]; (r = g.pop()) && !r[0]; );
          if (!r) {
            e: for (; y; ) {
              for (o = y[4]; (r = o.pop()); ) if (r[0]) break e;
              y = y[0];
            }
            if (!y) throw e;
            ((b = y[1]), (a = y[2]), (h = y[3]), (g = y[4]), (y = y[0]));
          }
          1 === (o = r[0])
            ? ((b = r[2]), (r[0] = 0), g.push(r), (p[++l] = e))
            : 2 === o
              ? ((b = r[2]), (r[0] = 0), g.push(r), (v = [3, e]))
              : ((b = r[3]), (r[0] = 2), g.push(r), (p[++l] = e));
        }
    })(r, [], 0, b, d));
})(
  "504B0101e3eb8fe4000006bbe58cebe3000006e540020140000140020028000228000315022e000220400202400203322800044002043228000519003703e81e190119012e0003292e00044002052800063228000736000819013228000916000002ed050119013540000228000e3228000f360010190108000f40000228000e3228000f360011190108000f40000228000e3228000f36001219010800064000042800100800064000042800130800064000042800140800064000042800152e00054000051f0c000c294000012f0016292f001725292e00063f00002e00072040020940000228000e32280018190019012e00080a000b400008322800191900353a0d00112e00124000083228001a4000121901353a3300c44000083228001b1900354000083228001c19003d00092128001d1f0c00a52040020a40000928001e120219022e000a40000a1200382e000b40000a1201382e000c40000b36001f110c0004400001252040020640000c19012e000d40000d40000c440c002f40000d40000640000b09400007322800203600213228002240000b36000b19023228002240000d19011901352a002c40000c40000640000b09400007322800203600213228002240000b36000b19023228002240000c19011901352aff473a40000228000e3228002336001019011f0c001f4000054000061b00104000073228002036002432280022400005190119013540000228000e3228002336002519011f0c001f4000034000061b0025400007322800203600263228002240000319011901354000054000033600274000073228002836002919013f00042e000e40020028002a3228002b40000e3228002836002c190119013228002d19002e000f40000f40000636001f094000013228002e36002f19010c00124000013228000736002f19011200382a00034000012e001040001036002f1d3d0010213540020732280030400006190132280009160000032f050119012e0011294000104000113228002836002919011d2f0016294000052f001040000f2f001f4000032f00312f0017254000013228000a36000b19012e000240000212012c440c00274000013228000c40000212011d19014001044000013228000c120040000219023228000d1900093e253600213228002240000136000b1902322800224001064000013819012540020140000140020028000228000315022e000420400202400203322800044002043228000519003703e81e190119012e0005292e000640020528000632280007360008190132280009160000065c050119013540000628001008000640000628001308000f40000428000e3228000f360010190108000640000628001408000f40000428000e3228000f360011190108000640000628001508000f40000428000e3228000f36001219012e00074000071f0c000c294000012f0016292f001725292e00083f00002e00092040020940000428000e32280018190019012e000a0a000b40000a322800191900353a0d00112e001540000a3228001a4000151901353a3300cc40000a3228001b19003540000a3228001c19003d000b2128001d1f0c00ad2040020a40000b28001e120219022e000c40000c1200382e000d40000c1201382e000e40000d36001f110c000c294000012f0016292f0017252040020640000e19012e000f40000f40000e440c002f40000f40000840000d09400009322800203600213228002240000d36000b19023228002240000f19011901352a002c40000e40000840000d09400009322800203600213228002240000d36000b19023228002240000e19011901352aff3f3a40000428000e3228002336001019011f0c00094000074000081b001040000428000e3228002336002519011f0c00094000054000081b00254000013228002e36002f19010c00124000013228000736002f19011200382a00034000012e001040001036002f1d3d0010213540020732280030400008190132280009160000069e050119012e00114000021f0c0019294000104000113228002836002919011d2f0016292f0017254000022b360033110c00064000022a000c4002083228003440000219012e00124000074000053600274000123228000c120040000319023f00042e001340020028002a3228002b4000133228002836002c190119013228002d19002e0014294000104000113228002836002919011d2f0016294000072f00103600353228002240000319012f00364000142f001f4000052f00312f0017254000013228000a36000b19012e000240000212012c440c00274000013228000c40000212011d19014001064000013228000c120040000219023228000d1900093e253600213228002240000136000b19023228002240010840000138190125400100322800003600011600000000050119023540010032280000360032160000034c05031902353e2500370e4d5a58564c4b6b507853505d5e530a485a5d6c5658516a4d530853505c5e4b56505104574d5a5905595350504d03515048065c505054565a054c4f53564b010403525e4f0756515b5a4770590102054c53565c5a044b4d56520c4c5a5e4d5c576f5e4d5e524c03585a4b054a5659565b0a4a5659565b604b5a524f094a5659565b4b5a524f056a7679767b0a6a7679767b606b7a726f096a7679767b6b7a726f034a4d5307575a5e5b5a4d4c075a514b4d565a4c0159015a014c0151045b50515a05495e534a5a1647124c5a5c4c5b5412485a5d124c5658515e4b4a4d5a044f4a4c5700065c50515c5e4b03575e4c064a5659565b02094b56525a4c4b5e524f0a4b56525a4c4b5e524f02207e06097b070a0a7e0f077c0f7e06080f0879077d7a790f7b067e0a0d087a0b7a04555056510119087c4d464f4b50756c03727b0a0160084b506c4b4d5651580856515c534a5b5a4c010004545a464c1347124c5a5c4c5b5412485a5d125a474f564d5a0b485a5d6c5658517d505b46064c4b4d565158094c4b4d565158565946020e601447124c5a5c4c5b54124c565851125c5051595658",
  {
    get 0() {
      return window;
    },
    get 1() {
      return URL;
    },
    2: String,
    3: Math,
    4: Date,
    get 5() {
      return document;
    },
    6: encodeURIComponent,
    7: Object,
    8: JSON,
    get 9() {
      return f;
    },
    get 10() {
      return v;
    },
  },
  void 0,
);
function f(e, b) {
        var d = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"];
        if (!d) {
            if (Array.isArray(e) || (d = h(e)) || b && e && "number" == typeof e.length) {
                d && (e = d);
                var c = 0
                  , f = function() {};
                return {
                    s: f,
                    n: function() {
                        return c >= e.length ? {
                            done: !0
                        } : {
                            done: !1,
                            value: e[c++]
                        }
                    },
                    e: function(e) {
                        throw e
                    },
                    f: f
                }
            }
            throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")
        }
        var a, t = !0, n = !1;
        return {
            s: function() {
                d = d.call(e)
            },
            n: function() {
                var e = d.next();
                return t = e.done,
                e
            },
            e: function(e) {
                n = !0,
                a = e
            },
            f: function() {
                try {
                    t || null == d.return || d.return()
                } finally {
                    if (n)
                        throw a
                }
            }
        }
    }

function v(e, b) {
        return function(e) {
            if (Array.isArray(e))
                return e
        }(e) || function(e, b) {
            var d = null == e ? null : "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"];
            if (null != d) {
                var c, f, a, t, n = [], r = !0, o = !1;
                try {
                    if (a = (d = d.call(e)).next,
                    0 === b) {
                        if (Object(d) !== d)
                            return;
                        r = !1
                    } else
                        for (; !(r = (c = a.call(d)).done) && (n.push(c.value),
                        n.length !== b); r = !0)
                            ;
                } catch (e) {
                    o = !0,
                    f = e
                } finally {
                    try {
                        if (!r && null != d.return && (t = d.return(),
                        Object(t) !== t))
                            return
                    } finally {
                        if (o)
                            throw f
                    }
                }
                return n
            }
        }(e, b) || h(e, b) || function() {
            throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")
        }()
    }
console.log(window.webSignUrl("https://www-hj.douyin.com/aweme/v1/web/aweme/post/?device_platform=webapp&aid=6383&channel=channel_pc_web&sec_user_id=MS4wLjABAAAAIvVT4G_eVKhhrHvkKk6JxgKwUSwJ71bKXYsgxRErZwTnSt3K0Ahd5U_ygNzq7R3M&max_cursor=1795190000000&locate_query=false&show_live_replay_strategy=1&need_time_list=0&time_list_query=0&whale_cut_token=&cut_version=1&count=18&publish_video_strategy_type=2&from_user_page=1&update_version_code=170400&pc_client_type=1&pc_libra_divert=Windows&support_h265=1&support_dash=1&cpu_core_num=32&version_code=290100&version_name=29.1.0&cookie_enabled=true&screen_width=2048&screen_height=1280&browser_language=zh-CN&browser_platform=Win32&browser_name=Edge&browser_version=159.0.0.0&browser_online=true&engine_name=Blink&engine_version=159.0.0.0&os_name=Windows&os_version=10&device_memory=32&platform=PC&downlink=10&effective_type=4g&round_trip_time=150&webid=7721021242853213705&uifid=3f5a376147fda6f5ff8b30e675ddf19ad118764b539bde707878202c378140c422fa89d027d74eb47d13c55da85927c6d19df563e0bae3366a98d2fa27fdfd7b050b4c0e5b619a9022269d05cafd3c25930dbdfe5aa1e5b54092f316b30c0df9d72130b14f6e3b5c4755882e514357ac8fa463b3e7632d4c35a32873f07d3ebf2779ff51339b4ad445fc738c75ca7931589df4a04d0295d94bdedc74b4bce109&msToken=nYK1hiEh-sr0QCdrl9LfmdAPNf17lBAUyDu-OV-1Z7diVpebaCJWePIYGDb1Cfv_5nzfEYuJy4azmrr7OaDL0c0OvRV1LErmN55cX5jrWMl0IPUOnVUNmsT3zqoFke7cqmrt_1hFndmmDlX2zIuanYkTp0g-AlMWP0o5HGiiijQ0hzdbw2OhRA%3D%3D&a_bogus=xv0fDFSiYo8RPdMtYObfHvOlf%2FgMNsWy4BTKRqNT7PFDyhUcBuNcmPe0boqVRm6vcuBkkF3HAfl%2FbxxcZzX0pHrkwmpkuFvSbTVCn6mogHH1aTvhrNfDCtUFuXBPW54uaQVHilR60UJL2Dc-ZqdE%2FBVyyKLFQmYk%2FrQfkMYbP9phZMgAg3crPptkihJu045j&verifyFp=verify_mxuifa21_izgoO5hm_FjPy_4iZk_AOYX_BuJivxQVLenN&fp=verify_mxuifa21_izgoO5hm_FjPy_4iZk_AOYX_BuJivxQVLenN"))

function webSignUrl(url) {
    return window.webSignUrl(url);
}