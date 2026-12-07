import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  CalendarDays,
  Clock3,
  Users,
  Search,
  Star,
  ShieldCheck,
  Menu,
  X,
  Globe2,
  Bell,
  Check,
  ChevronRight,
  LogOut,
  MessageCircle,
  LayoutDashboard,
  HeartHandshake,
  BriefcaseBusiness,
  Stethoscope,
  ShoppingBag,
  Sparkles,
  Music2,
  Wallet,
  ClipboardList,
  Settings,
  UserRound,
  Plus,
  Trash2,
  Award,
  Printer,
  LifeBuoy,
  PhoneCall,
  Timer,
  AlertTriangle,
} from "lucide-react";
import "./platform.css";
import ChatCenter from "./chat.jsx";
import { LEGAL, LegalPage } from "./legal.jsx";
import Intro, { shouldShowIntro, INTRO_ROUTE } from "./intro.jsx";
import { INLINE_VIDEO_ATTRS, useInlineAutoplay } from "./autoplay.js";
import {
  LATE_GRACE_MINUTES,
  kstDate,
  LEVELS,
  LEVEL_KEYS,
  MODES,
  PRICING_DEFAULTS,
  cancellationTerms,
  minimumMinutes,
  quote,
} from "./pricing.js";
import {
  MobileNavigation,
  AccountPage,
  ConnectionNotice,
  PaymentHandoff,
} from "./mobile.jsx";
import {
  requestAPI,
  nativeApp,
  openCheckout,
  startMobileRuntime,
} from "./mobile-runtime.js";
const purposes = {
  shopping: ["购物翻译", "쇼핑 통역"],
  errands: ["行政手续", "행정·생활 통역"],
  business: ["商务口译", "비즈니스 통역"],
  medical: ["就医翻译", "의료 통역"],
  beauty: ["医美翻译", "미용·성형 통역"],
  concert: ["活动翻译", "행사 통역"],
};
// Each scene list ends with 等等 / 등: the categories are examples of when someone
// needs an interpreter, not a closed menu. Every label says 翻译 / 통역 rather than
// 陪同 / 동행 — the service is interpreting, and the guiding word carries 여행업 risk.
const purposeScenes = {
  shopping: [
    "百货商场、免税店、美妆门店、传统市场等等",
    "백화점, 면세점, 뷰티 매장, 전통시장 등",
  ],
  errands: [
    "外国人登录证、银行开户、手机开通、看房租房、入学与宿舍手续等等",
    "외국인등록, 은행 계좌 개설, 통신 개통, 부동산, 입학·기숙사 수속 등",
  ],
  business: [
    "商务会面、合作洽谈、展会参观、工厂考察、采购对接等等",
    "비즈니스 미팅, 상담, 전시회, 공장 방문, 소싱 등",
  ],
  medical: [
    "医院挂号、问诊沟通、检查说明、用药说明等等",
    "접수, 진료 통역, 검사 안내, 복약 안내 등",
  ],
  beauty: [
    "皮肤科、整形外科的面诊沟通与术后随访等等",
    "피부과·성형외과 상담 통역, 사후 관리 소통 등",
  ],
  concert: [
    "演唱会、粉丝见面会、展览、体育赛事、线下活动等等",
    "콘서트, 팬미팅, 전시, 스포츠 경기, 오프라인 행사 등",
  ],
};
const purposeIcons = {
  shopping: ShoppingBag,
  errands: ClipboardList,
  business: BriefcaseBusiness,
  medical: Stethoscope,
  beauty: Sparkles,
  concert: Music2,
};
// Every 시 in South Korea: Seoul, the six metropolitan cities, Sejong and the 77
// cities under the provinces.
const cities = {
  seoul: ["首尔", "서울"],
  incheon: ["仁川", "인천"],
  suwon: ["水原", "수원"],
  goyang: ["高阳", "고양"],
  yongin: ["龙仁", "용인"],
  seongnam: ["城南", "성남"],
  bucheon: ["富川", "부천"],
  hwaseong: ["华城", "화성"],
  ansan: ["安山", "안산"],
  namyangju: ["南杨州", "남양주"],
  anyang: ["安养", "안양"],
  pyeongtaek: ["平泽", "평택"],
  siheung: ["始兴", "시흥"],
  paju: ["坡州", "파주"],
  uijeongbu: ["议政府", "의정부"],
  gimpo: ["金浦", "김포"],
  gwangju_gyeonggi: ["广州（京畿）", "광주(경기)"],
  gwangmyeong: ["光明", "광명"],
  gunpo: ["军浦", "군포"],
  hanam: ["河南", "하남"],
  osan: ["乌山", "오산"],
  yangju: ["杨州", "양주"],
  icheon: ["利川", "이천"],
  guri: ["九里", "구리"],
  anseong: ["安城", "안성"],
  pocheon: ["抱川", "포천"],
  uiwang: ["义王", "의왕"],
  yeoju: ["骊州", "여주"],
  dongducheon: ["东豆川", "동두천"],
  gwacheon: ["果川", "과천"],
  chuncheon: ["春川", "춘천"],
  wonju: ["原州", "원주"],
  gangneung: ["江陵", "강릉"],
  donghae: ["东海", "동해"],
  taebaek: ["太白", "태백"],
  sokcho: ["束草", "속초"],
  samcheok: ["三陟", "삼척"],
  daejeon: ["大田", "대전"],
  sejong: ["世宗", "세종"],
  cheongju: ["清州", "청주"],
  chungju: ["忠州", "충주"],
  jecheon: ["堤川", "제천"],
  cheonan: ["天安", "천안"],
  gongju: ["公州", "공주"],
  boryeong: ["保宁", "보령"],
  asan: ["牙山", "아산"],
  seosan: ["瑞山", "서산"],
  nonsan: ["论山", "논산"],
  gyeryong: ["鸡龙", "계룡"],
  dangjin: ["唐津", "당진"],
  gwangju: ["光州", "광주"],
  jeonju: ["全州", "전주"],
  gunsan: ["群山", "군산"],
  iksan: ["益山", "익산"],
  jeongeup: ["井邑", "정읍"],
  namwon: ["南原", "남원"],
  gimje: ["金堤", "김제"],
  mokpo: ["木浦", "목포"],
  yeosu: ["丽水", "여수"],
  suncheon: ["顺天", "순천"],
  naju: ["罗州", "나주"],
  gwangyang: ["光阳", "광양"],
  busan: ["釜山", "부산"],
  daegu: ["大邱", "대구"],
  ulsan: ["蔚山", "울산"],
  pohang: ["浦项", "포항"],
  gyeongju: ["庆州", "경주"],
  gimcheon: ["金泉", "김천"],
  andong: ["安东", "안동"],
  gumi: ["龟尾", "구미"],
  yeongju: ["荣州", "영주"],
  yeongcheon: ["永川", "영천"],
  sangju: ["尚州", "상주"],
  mungyeong: ["闻庆", "문경"],
  gyeongsan: ["庆山", "경산"],
  changwon: ["昌原", "창원"],
  jinju: ["晋州", "진주"],
  tongyeong: ["统营", "통영"],
  sacheon: ["泗川", "사천"],
  gimhae: ["金海", "김해"],
  miryang: ["密阳", "밀양"],
  geoje: ["巨济", "거제"],
  yangsan: ["梁山", "양산"],
  jeju: ["济州", "제주"],
  seogwipo: ["西归浦", "서귀포"],
};
// Province groupings for the <optgroup>s; every key above appears exactly once.
const cityGroups = [
  [
    ["首都圈", "수도권"],
    [
      "seoul",
      "incheon",
      "suwon",
      "goyang",
      "yongin",
      "seongnam",
      "bucheon",
      "hwaseong",
      "ansan",
      "namyangju",
      "anyang",
      "pyeongtaek",
      "siheung",
      "paju",
      "uijeongbu",
      "gimpo",
      "gwangju_gyeonggi",
      "gwangmyeong",
      "gunpo",
      "hanam",
      "osan",
      "yangju",
      "icheon",
      "guri",
      "anseong",
      "pocheon",
      "uiwang",
      "yeoju",
      "dongducheon",
      "gwacheon",
    ],
  ],
  [
    ["江原", "강원"],
    [
      "chuncheon",
      "wonju",
      "gangneung",
      "donghae",
      "taebaek",
      "sokcho",
      "samcheok",
    ],
  ],
  [
    ["忠清", "충청"],
    [
      "daejeon",
      "sejong",
      "cheongju",
      "chungju",
      "jecheon",
      "cheonan",
      "gongju",
      "boryeong",
      "asan",
      "seosan",
      "nonsan",
      "gyeryong",
      "dangjin",
    ],
  ],
  [
    ["全罗", "전라"],
    [
      "gwangju",
      "jeonju",
      "gunsan",
      "iksan",
      "jeongeup",
      "namwon",
      "gimje",
      "mokpo",
      "yeosu",
      "suncheon",
      "naju",
      "gwangyang",
    ],
  ],
  [
    ["庆尚", "경상"],
    [
      "busan",
      "daegu",
      "ulsan",
      "pohang",
      "gyeongju",
      "gimcheon",
      "andong",
      "gumi",
      "yeongju",
      "yeongcheon",
      "sangju",
      "mungyeong",
      "gyeongsan",
      "changwon",
      "jinju",
      "tongyeong",
      "sacheon",
      "gimhae",
      "miryang",
      "geoje",
      "yangsan",
    ],
  ],
  [
    ["济州", "제주"],
    ["jeju", "seogwipo"],
  ],
];
const levels = {
  basic: ["基础交流", "기초 회화"],
  fluent: ["流利", "유창함"],
  native: ["接近母语", "원어민 수준"],
};
const styles = {
  friendly: ["活泼友好", "밝고 친근함"],
  quiet: ["安静细致", "차분하고 세심함"],
  professional: ["专业高效", "전문적이고 효율적"],
};
const statusLabels = {
  requested: ["待随行翻译确认", "수락 대기"],
  awaiting_payment: ["待付款", "결제 대기"],
  confirmed: ["预约已确认", "예약 확정"],
  rejected: ["未被接受", "거절됨"],
  cancelled: ["已取消", "취소됨"],
  expired: ["已超时", "기한 만료"],
  in_service: ["服务中", "서비스 중"],
  completion_pending: ["待游客确认完成", "완료 확인 대기"],
  completed: ["已完成", "완료"],
  pending: ["待审核", "심사 대기"],
  approved: ["已通过", "승인"],
  needs_changes: ["待补充资料", "보완 필요"],
  suspended: ["已下架", "노출 중단"],
  open: ["待处理", "처리 대기"],
  resolved: ["已处理", "처리 완료"],
};
const payLabels = {
  unpaid: ["未付款", "미결제"],
  paid: ["已核实到账", "입금 확인"],
  partially_refunded: ["部分退款", "부분 환불"],
  refunded: ["已全额退款", "전액 환불"],
};
const settleLabels = {
  not_eligible: ["未进入结算", "정산 대상 아님"],
  pending: ["待结算", "정산 대기"],
  paid: ["已登记结算", "정산 등록됨"],
};
const roles = {
  guest: ["游客", "이용자"],
  guide: ["随行翻译", "통역사"],
  admin: ["管理员", "관리자"],
  support: ["客服", "고객지원"],
  finance: ["财务", "재무"],
  reviewer: ["审核人员", "심사 담당"],
};
// Each map holds a pair; an unknown key still has to read as something.
// Durations in this product span a ten-minute call and a twelve-hour day, and are
// read by people checking a bill. 215 minutes is a number to decode; 3 小时 35 分 is
// not. Under an hour it stays in minutes, where that is how people say it.
const duration = (minutes, t) => {
  const m = Math.max(0, Math.round(Number(minutes) || 0));
  if (m < 60) return `${m} ${t("分钟", "분")}`;
  const h = Math.floor(m / 60),
    rest = m % 60;
  return rest
    ? `${h} ${t("小时", "시간")} ${rest} ${t("分", "분")}`
    : `${h} ${t("小时", "시간")}`;
};
const pick = (map, key, t) => (map[key] ? t(...map[key]) : key);
// Components get t() as a prop; module-level helpers read the stored choice instead.
// The two agree because App writes km-language whenever the reader switches.
const tr = (zh, ko) => {
  try {
    return localStorage.getItem("km-language") === "ko" ? ko || zh : zh;
  } catch {
    return zh;
  }
};
// Browsers that localise the native date/time picker from the field's own language
// need it spelled out; the others follow the browser's UI language, which is already
// the reader's own.
const inputLang = () => tr("zh-CN", "ko");
// What the interpreter receives: the order total, less any refund, less the
// platform's commission on what is left. Defined once because the work record and
// the income table both state it, and two copies would drift.
const guideEarning = (b) => {
  const total = Number(b.total) || 0;
  if (!total) return 0;
  const net = Math.max(0, total - (Number(b.refund) || 0));
  return Math.max(
    0,
    net - Math.round(((Number(b.commission) || 0) * net) / total),
  );
};
// A customer's name has no place on a document that may be handed to a tax office or
// an employer — 《译员服务准则》四 forbids disclosing client identity. The first
// character is enough for the interpreter to recognise the job.
const maskName = (n) =>
  !n ? "—" : n.length <= 1 ? n : n[0] + "*".repeat(Math.min(3, n.length - 1));
const money = (n) => "¥" + Number(n || 0).toLocaleString("zh-CN");
const kst = (n) =>
  new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Seoul",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(n));
// Just the clock part of an instant, in Seoul — for the end of a range whose date the
// start already gave.
const hm2 = (n) =>
  new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(n));
const day = (offset = 1) =>
  new Date(Date.now() + 32400000 + offset * 86400000)
    .toISOString()
    .slice(0, 10);
const hm = (n) =>
  `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
const mins = (s) =>
  s.split(":").reduce((a, v, i) => a + Number(v) * (i ? 1 : 60), 0);
let csrf = "";
let previewConnection = false;
async function api(path, method = "GET", body) {
  if (
    import.meta.env.MODE === "showcase" &&
    previewConnection &&
    path !== "/session"
  )
    return (await import("./showcase.js")).showcaseApi(path, method, body);
  let { r, data } = await send(path, method, body);
  // A page holds the session token it was given when it loaded. Signing in anywhere
  // else in the same browser puts a different session behind it, and from then on
  // every write from this page is refused — the sign-up form, and even the logout
  // that would have cleared it. Fetch the live token and send the request once more,
  // so the person never has to know to reload.
  if (!r.ok && data.code === "CSRF_STALE" && path !== "/session") {
    const s = await send("/session");
    if (s.r.ok && s.data.csrf && s.data.csrf !== csrf) {
      csrf = s.data.csrf;
      ({ r, data } = await send(path, method, body));
    }
  }
  if (
    import.meta.env.MODE === "showcase" &&
    path === "/session" &&
    data.code === "BACKEND_NOT_CONFIGURED"
  ) {
    previewConnection = true;
    return (await import("./showcase.js")).showcaseApi(path, method, body);
  }
  if (!r.ok) throw Error(data.error || tr("请求失败", "요청에 실패했습니다"));
  if (path === "/session") previewConnection = false;
  return data;
}
async function send(path, method = "GET", body) {
  const r = await requestAPI(path, method, body, csrf);
  try {
    return { r, data: await r.json() };
  } catch {
    throw Error(
      tr(
        "服务连接失败，请稍后重试",
        "서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요",
      ),
    );
  }
}
function useLoad(path, revision = 0) {
  const [state, set] = useState({ data: null, loading: true, error: "" });
  useEffect(() => {
    let active = true;
    set((s) => ({ ...s, loading: true, error: "" }));
    const load = () =>
      api(path)
        .then((data) => active && set({ data, loading: false, error: "" }))
        .catch(
          (e) =>
            active && set((s) => ({ ...s, loading: false, error: e.message })),
        );
    load();
    const timer = path.startsWith("/bookings")
      ? setInterval(load, 15000)
      : null;
    return () => {
      active = false;
      if (timer) clearInterval(timer);
    };
  }, [path, revision]);
  return state;
}
function Button({ children, secondary = false, danger = false, ...props }) {
  return (
    <button
      className={`button ${secondary ? "secondary" : ""} ${danger ? "danger" : ""}`}
      {...props}
    >
      {children}
    </button>
  );
}
function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
function Select({ options, value, onChange, groups, ...props }) {
  const option = (k) => (
    <option key={k} value={k}>
      {options[k]}
    </option>
  );
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      {groups
        ? groups.map(([label, keys]) => (
            <optgroup key={label} label={label}>
              {keys.map(option)}
            </optgroup>
          ))
        : Object.keys(options).map(option)}
    </select>
  );
}
function State({ loading, error, empty = false, children }) {
  if (loading)
    return <div className="empty">{tr("正在加载…", "불러오는 중…")}</div>;
  if (error)
    return (
      <div className="notice error" role="alert">
        {error}
      </div>
    );
  if (empty)
    return (
      <div className="empty">
        <Search size={28} />
        <h3>{tr("暂时没有记录", "아직 기록이 없습니다")}</h3>
        <p>
          {tr(
            "可以调整条件，或稍后再查看。",
            "조건을 바꾸거나 잠시 후 다시 확인해 보세요.",
          )}
        </p>
      </div>
    );
  return children;
}
function Badge({ status, t }) {
  return (
    <span className={`badge ${status}`}>
      {statusLabels[status] ? t(...statusLabels[status]) : status}
    </span>
  );
}
function Avatar({ src, name }) {
  return src ? (
    <img
      className="avatar"
      src={src}
      alt={name}
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  ) : (
    <span className="avatar initials">{name?.slice(0, 1) || "K"}</span>
  );
}
function App() {
  const [lang, setLang] = useState(localStorage.getItem("km-language") || "zh"),
    [route, setRoute] = useState(location.pathname),
    [session, setSession] = useState(null),
    [ready, setReady] = useState(false),
    [sessionError, setSessionError] = useState(""),
    [revision, setRevision] = useState(0),
    [toast, setToast] = useState(""),
    [mobile, setMobile] = useState(false),
    [notice, setNotice] = useState(false),
    [notifications, setNotifications] = useState([]),
    [chatUnread, setChatUnread] = useState(0);
  const [search, setSearch] = useState(() => {
    const p = new URLSearchParams(location.search);
    return {
      city: p.get("city") || "seoul",
      date: p.get("date") || day(),
      time: p.get("time") || "10:00",
      // 两种服务模式: an interpreter in the room, or a voice call. The call is priced
      // off a reduced base and has its own ten-minute minimum, so it is part of the
      // search rather than something chosen at checkout.
      mode: MODES[p.get("mode")] ? p.get("mode") : "onsite",
      // Duration lives in minutes because a voice call is booked in minutes; the
      // on-site picker still offers whole hours.
      minutes: Number(p.get("minutes") || Number(p.get("hours") || 3) * 60),
      adults: Number(p.get("adults") || 1),
      children: Number(p.get("children") || 0),
      purposes: (p.get("purposes") || "shopping")
        .split(",")
        .filter((v) => v in purposes),
      budget: p.get("budget") || "",
      chinese: p.get("chinese") || "",
      style: p.get("style") || "",
      sort: "recommended",
    };
  });
  const t = (zh, ko) => (lang === "ko" ? ko || zh : zh),
    labels = (obj) =>
      Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, t(...v)]));
  const navigate = (path) => {
    history.pushState({}, "", path);
    setRoute(new URL(path, location.origin).pathname);
    setMobile(false);
    window.scrollTo(0, 0);
  };
  const refresh = () => setRevision((v) => v + 1);
  const message = (s) => {
    setToast(s);
    setTimeout(() => setToast(""), 5000);
  };
  async function reloadSession() {
    try {
      const s = await api("/session");
      csrf = s.csrf || "";
      setSession(s);
      setSessionError("");
    } catch (e) {
      setSessionError(e.message);
    } finally {
      setReady(true);
    }
  }
  useEffect(() => {
    const f = () => setRoute(location.pathname);
    window.addEventListener("popstate", f);
    window.addEventListener("km-resume", refresh);
    reloadSession();
    return () => {
      window.removeEventListener("popstate", f);
      window.removeEventListener("km-resume", refresh);
    };
  }, []);
  useEffect(() => {
    localStorage.setItem("km-language", lang);
    document.documentElement.lang = lang === "ko" ? "ko" : "zh-CN";
  }, [lang]);
  useEffect(() => {
    if (!session?.user) {
      setNotifications([]);
      setChatUnread(0);
      return;
    }
    let stopped = false;
    const load = () => {
      api("/conversations")
        .then(
          (rows) =>
            !stopped && setChatUnread(rows.reduce((n, c) => n + c.unread, 0)),
        )
        .catch(() => {});
      return api("/notifications")
        .then((v) => !stopped && setNotifications(v))
        .catch(() => {});
    };
    load();
    const timer = setInterval(load, 20000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [session?.user?.id, revision]);
  const [intro, setIntro] = useState(() => shouldShowIntro(location.pathname));
  const user = session?.user,
    adminZone = route.startsWith("/admin"),
    staff =
      user && ["admin", "support", "finance", "reviewer"].includes(user.role);
  const ctx = {
    t,
    labels,
    navigate,
    user,
    session,
    search,
    setSearch,
    revision,
    refresh,
    message,
    reloadSession,
    logout,
  };
  async function logout() {
    try {
      await api("/logout", "POST", {});
      csrf = "";
      await reloadSession();
      navigate(adminZone ? "/admin/login" : "/");
    } catch (e) {
      message(e.message);
    }
  }
  return (
    <>
      {intro && (
        <Intro
          t={t}
          onDone={() => {
            setIntro(false);
            if (route === INTRO_ROUTE) navigate("/");
          }}
        />
      )}
      <ConnectionNotice t={t} />
      {session?.preview && (
        <div className="showcase-bar">
          <strong>
            {t(
              "界面预览 · 示例随行翻译资料 · 正式注册、预约和收款尚未开放",
              "화면 미리보기 · 예시 통역사 프로필 · 실제 가입, 예약, 결제는 아직 열리지 않았습니다",
            )}
          </strong>
        </div>
      )}
      {adminZone ? (
        <header className="admin-header">
          <button className="brand" onClick={() => navigate("/admin")}>
            Kilo<span>Mate</span> <small>{t("运营管理", "운영 관리")}</small>
          </button>
          <div>
            {staff && (
              <>
                <span>{user.name}</span>
                <button className="text-button" onClick={logout}>
                  退出管理账户
                </button>
              </>
            )}
            <button className="text-button" onClick={() => navigate("/")}>
              访问网站首页
            </button>
          </div>
        </header>
      ) : (
        <header className="header">
          <div className="nav-wrap">
            <button className="brand" onClick={() => navigate("/")}>
              Kilo<span>Mate</span>
              <span className="brand-dot">✦</span>
            </button>
            <nav className={mobile ? "nav open" : "nav"}>
              <button
                className={route === "/" ? "active" : ""}
                onClick={() => navigate("/")}
              >
                {t("寻找随行翻译", "메이트 찾기")}
              </button>
              <button
                className={route === "/interpreters" ? "active" : ""}
                onClick={() => navigate("/interpreters")}
              >
                {t("译员列表", "통역사 목록")}
              </button>
              <button
                className={route === "/help" ? "active" : ""}
                onClick={() => navigate("/help")}
              >
                {t("帮助中心", "도움말 센터")}
              </button>
              {user && (
                <button onClick={() => navigate("/orders")}>
                  {t("我的订单", "내 예약")}
                </button>
              )}
              {user && ["guest", "guide"].includes(user.role) && (
                <button onClick={() => navigate("/messages")}>
                  消息{" "}
                  {chatUnread > 0 && (
                    <span className="unread-pill">
                      {chatUnread > 99 ? "99+" : chatUnread}
                    </span>
                  )}
                </button>
              )}
              {user?.role === "guide" && (
                <button onClick={() => navigate("/guide")}>
                  {t("随行翻译工作台", "메이트 관리")}
                </button>
              )}
              {!user && (
                <button onClick={() => navigate("/join")}>
                  {t("成为随行翻译", "메이트 지원")}
                </button>
              )}
            </nav>
            <div className="nav-right">
              {!user && (
                <button
                  className="text-button"
                  onClick={() => navigate("/guide/login")}
                >
                  {t("随行翻译登录", "메이트 로그인")}
                </button>
              )}
              <button
                className="language"
                onClick={() => setLang(lang === "zh" ? "ko" : "zh")}
              >
                <Globe2 size={16} />
                {lang === "zh" ? "한국어" : "中文"}
              </button>
              {user ? (
                <>
                  <button
                    className="icon-btn"
                    aria-label={t("通知", "알림")}
                    onClick={() => {
                      setNotice(!notice);
                      api("/notifications", "POST", {})
                        .then(refresh)
                        .catch(() => {});
                    }}
                  >
                    <Bell size={19} />
                    {notifications.some((n) => !n.is_read) && <i />}
                  </button>
                  <button
                    className="user-name"
                    onClick={() => navigate("/orders")}
                  >
                    {user.name}
                  </button>
                  <button
                    className="icon-btn"
                    aria-label={t("退出", "로그아웃")}
                    onClick={logout}
                  >
                    <LogOut size={17} />
                  </button>
                </>
              ) : (
                <Button onClick={() => navigate("/login")}>
                  {t("登录 / 注册", "로그인 / 가입")}
                </Button>
              )}
              <button
                className="hamburger icon-btn"
                aria-label={t("菜单", "메뉴")}
                onClick={() => setMobile(!mobile)}
              >
                {mobile ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </header>
      )}
      {notice && (
        <aside className="notifications">
          <div className="row">
            <h3>{t("通知", "알림")}</h3>
            <button
              className="icon-btn"
              aria-label={t("关闭通知", "알림 닫기")}
              onClick={() => setNotice(false)}
            >
              <X size={18} />
            </button>
          </div>
          {!notifications.length ? (
            <p>{t("暂无通知", "알림이 없습니다")}</p>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  setNotice(false);
                  if (n.booking_id) navigate("/orders/" + n.booking_id);
                }}
              >
                <span>{n.body}</span>
                <small>{kst(n.created)}</small>
              </button>
            ))
          )}
        </aside>
      )}
      {!ready ? (
        <div className="empty">
          {t("正在连接平台…", "플랫폼에 연결하는 중…")}
        </div>
      ) : sessionError ? (
        <div className="page">
          <div className="notice error">
            {sessionError}{" "}
            <button onClick={reloadSession}>{t("重试", "다시 시도")}</button>
          </div>
        </div>
      ) : (
        <main>
          {route === "/" ? (
            <Home {...ctx} />
          ) : adminZone ? (
            staff ? (
              <Admin {...ctx} />
            ) : (
              <Auth {...ctx} portal="admin" returnTo="/admin" />
            )
          ) : ["/login", "/join", "/guide/login"].includes(route) ? (
            <Auth
              key={route}
              {...ctx}
              portal={
                route === "/guide/login" || route === "/join"
                  ? "guide"
                  : "guest"
              }
              joining={route === "/join"}
              returnTo={new URLSearchParams(location.search).get("next")}
            />
          ) : route.startsWith("/guides/") ? (
            <GuideDetail {...ctx} id={route.split("/")[2]} />
          ) : route === "/account" ? (
            <AccountPage {...ctx} />
          ) : !nativeApp &&
            ["/payments/success", "/payments/fail"].includes(route) &&
            new URLSearchParams(location.search).get("client") === "app" ? (
            <PaymentHandoff
              failed={route === "/payments/fail"}
              navigate={navigate}
              t={t}
            />
          ) : route === "/interpreters" ? (
            <Interpreters {...ctx} />
          ) : route === "/help" ? (
            <Help {...ctx} />
          ) : LEGAL[route] ? (
            <LegalPage route={route} navigate={navigate} t={t} />
          ) : !user ? (
            <Auth
              {...ctx}
              portal={route.startsWith("/guide") ? "guide" : "guest"}
              returnTo={route + location.search}
            />
          ) : route === "/payments/success" || route === "/payments/fail" ? (
            <PaymentReturn {...ctx} failed={route === "/payments/fail"} />
          ) : route === "/messages" || route.startsWith("/messages/") ? (
            <ChatCenter
              key={route}
              {...ctx}
              api={api}
              id={route.split("/")[2] || null}
            />
          ) : route === "/orders" ? (
            <Orders {...ctx} />
          ) : route.startsWith("/orders/") ? (
            <OrderDetail {...ctx} id={route.split("/")[2]} />
          ) : route === "/guide" && user.role === "guide" ? (
            <GuideWorkspace {...ctx} />
          ) : route === "/admin" && staff ? (
            <Admin {...ctx} />
          ) : (
            <div className="empty">
              页面不存在或没有访问权限
              <Button onClick={() => navigate("/")}>
                {t("返回首页", "홈으로")}
              </Button>
            </div>
          )}
        </main>
      )}
      <footer>
        <div>
          <b className="brand">
            Kilo<span>Mate</span>
          </b>
          <p>
            {t("让每一次同行，都有明确的约定。", "함께하는 시간, 분명한 약속.")}
          </p>
        </div>
        <div>
          <span>{t("韩国全境 · 85 个城市", "대한민국 전역 · 85개 도시")}</span>
          <small>
            © {new Date().getFullYear()} KiloMate ·{" "}
            {t("所有服务时间均为韩国时间", "모든 시간은 한국 시간 기준")}
          </small>
          <nav className="legal-nav">
            {Object.entries(LEGAL).map(([path, page]) => (
              <button
                key={path}
                className="text-button"
                onClick={() => navigate(path)}
              >
                {t(...page.title)}
              </button>
            ))}
          </nav>
        </div>
      </footer>
      {!adminZone && (
        <MobileNavigation
          route={route}
          user={user}
          navigate={navigate}
          unread={chatUnread}
          t={t}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}
function PurposePicker({ value, onChange, t }) {
  const icons = purposeIcons;
  return (
    <div className="purpose-picker">
      {Object.entries(purposes).map(([k, v]) => {
        const I = icons[k];
        return (
          <label key={k} className={value.includes(k) ? "chosen" : ""}>
            <input
              type="checkbox"
              checked={value.includes(k)}
              onChange={(e) =>
                onChange(
                  e.target.checked
                    ? [...value, k]
                    : value.filter((x) => x !== k),
                )
              }
            />
            <I size={18} />
            {t(...v)}
            {value.includes(k) && <Check size={14} />}
          </label>
        );
      })}
    </div>
  );
}
function SearchFields({ search, setSearch, t, labels }) {
  const change = (k, v) => setSearch((s) => ({ ...s, [k]: v }));
  const online = search.mode === "online";
  // Switching mode has to move the duration too: 3 hours is a strange voice call and
  // 20 minutes is not a booking anyone travels for.
  const setMode = (mode) =>
    setSearch((s) => ({
      ...s,
      mode,
      minutes: mode === "online" ? 30 : Math.max(120, s.minutes),
    }));
  return (
    <>
      <div
        className="mode-switch"
        role="group"
        aria-label={t("服务模式", "서비스 방식")}
      >
        {[
          [
            "onsite",
            Users,
            t("线下一对一", "오프라인 1:1"),
            t("译员到现场，全程翻译", "통역사가 현장에서 통역"),
          ],
          [
            "online",
            MessageCircle,
            t("线上语音通话", "온라인 음성 통화"),
            t(
              "远程实时翻译，约为线下的一半",
              "원격 실시간 통역, 오프라인의 약 50%",
            ),
          ],
        ].map(([key, Icon, title, note]) => (
          <button
            key={key}
            type="button"
            className={search.mode === key ? "mode-option on" : "mode-option"}
            aria-pressed={search.mode === key}
            onClick={() => setMode(key)}
          >
            <Icon size={18} />
            <b>{title}</b>
            <small>{note}</small>
          </button>
        ))}
      </div>
      <div className="search-grid">
        {online ? (
          <Field label={t("服务城市", "도시")}>
            <div className="field-static">
              {t("语音通话不限城市", "음성 통화는 도시 제한 없음")}
            </div>
          </Field>
        ) : (
          <Field label={t("服务城市", "도시")}>
            <Select
              options={labels(cities)}
              groups={cityGroups.map(([label, keys]) => [t(...label), keys])}
              value={search.city}
              onChange={(v) => change("city", v)}
            />
          </Field>
        )}
        <Field label={t("服务日期", "날짜")}>
          <input
            type="date"
            lang={inputLang()}
            min={day(0)}
            required
            value={search.date}
            onChange={(e) => change("date", e.target.value)}
          />
        </Field>
        <Field label={t("开始时间 · 韩国时间", "시작 시간 · 한국 시간")}>
          <input
            type="time"
            lang={inputLang()}
            required
            value={search.time}
            onChange={(e) => change("time", e.target.value)}
          />
        </Field>
        <Field
          label={
            online
              ? t("通话时长 · 最低10分钟", "통화 시간 · 최소 10분")
              : t("服务时长 · 最低2小时", "이용 시간 · 최소 2시간")
          }
        >
          <Select
            value={search.minutes}
            onChange={(v) => change("minutes", Number(v))}
            options={Object.fromEntries(
              (online
                ? [10, 15, 20, 30, 45, 60, 90, 120]
                : Array.from({ length: 12 }, (_, i) => (i + 1) * 60)
              ).map((m) => [m, duration(m, t)]),
            )}
          />
        </Field>
        {!online && (
          <>
            <Field label={t("成人", "성인")}>
              <input
                type="number"
                min="1"
                max="12"
                value={search.adults}
                onChange={(e) => change("adults", Number(e.target.value))}
              />
            </Field>
            <Field label={t("儿童", "어린이")}>
              <input
                type="number"
                min="0"
                max="12"
                value={search.children}
                onChange={(e) => change("children", Number(e.target.value))}
              />
            </Field>
          </>
        )}
      </div>
      <p className="label">
        {t(
          "服务场景 · 可多选，需全部满足",
          "서비스 상황 · 복수 선택, 모두 충족",
        )}
      </p>
      <PurposePicker
        value={search.purposes}
        onChange={(v) => change("purposes", v)}
        t={t}
      />
      <details className="filters">
        <summary>
          {t(
            "更多偏好：预算、中文水平、服务风格",
            "추가 조건: 예산, 중국어, 스타일",
          )}
        </summary>
        <div className="form-grid three">
          <Field label={t("本次服务预算上限（人民币）", "총 예산 한도 (위안)")}>
            <input
              type="number"
              min="1"
              placeholder={t("不限", "제한 없음")}
              value={search.budget}
              onChange={(e) => change("budget", e.target.value)}
            />
          </Field>
          <Field label={t("中文水平", "중국어 수준")}>
            <Select
              value={search.chinese}
              onChange={(v) => change("chinese", v)}
              options={{ "": t("不限", "전체"), ...labels(levels) }}
            />
          </Field>
          <Field label={t("服务风格", "서비스 스타일")}>
            <Select
              value={search.style}
              onChange={(v) => change("style", v)}
              options={{ "": t("不限", "전체"), ...labels(styles) }}
            />
          </Field>
        </div>
      </details>
    </>
  );
}
// The hero film is decoration: anyone who has asked for less motion, or is paying for
// their data, gets the still frame the video would have started on.
function HeroBackdrop() {
  const [motion, setMotion] = useState(false);
  const video = useRef(null);
  useEffect(() => {
    let still = false;
    try {
      still =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !!navigator.connection?.saveData;
    } catch {
      still = false;
    }
    setMotion(!still);
  }, []);
  const playing = useInlineAutoplay(video, motion);
  // The still frame drifts underneath on its own. A browser that refuses to autoplay
  // — WeChat's, most of the time — then still shows a moving backdrop, and the video
  // fades over it the moment it does start.
  return (
    <>
      <div className={motion ? "hero-still drifting" : "hero-still"} />
      {motion && (
        <video
          ref={video}
          className={playing ? "hero-video playing" : "hero-video"}
          src="/media/seoul.mp4"
          autoPlay
          loop
          preload="metadata"
          aria-hidden="true"
          {...INLINE_VIDEO_ATTRS}
        />
      )}
    </>
  );
}
function Home(ctx) {
  const { t, labels, search, setSearch, navigate, session } = ctx;
  const [results, setResults] = useState(null),
    [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  async function find(e) {
    e.preventDefault();
    if (!search.purposes.length) {
      setError(
        t("请选择至少一种服务场景", "서비스 상황을 하나 이상 선택해 주세요"),
      );
      return;
    }
    setLoading(true);
    setError("");
    try {
      let qs = new URLSearchParams({
        ...search,
        purposes: search.purposes.join(","),
      });
      setResults(await api("/guides?" + qs));
      setTimeout(
        () =>
          document
            .getElementById("results")
            ?.scrollIntoView({ behavior: "smooth", block: "start" }),
        100,
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  return (
    <>
      <div className="stage-bg" aria-hidden="true">
        <HeroBackdrop />
        <div className="hero-shade" />
      </div>
      <section className="hero">
        <div className="hero-inner">
          {/* The English tagline is the kicker for a Chinese reader and the
              headline for a Korean one, so neither sees it twice. */}
          <span className="eyebrow light">
            {t("YOUR PERSONAL LANGUAGE BUTLER, ANYWHERE YOU GO.", "KILOMATE")}
          </span>
          <h1>
            {t(
              session.settings.heroTitle,
              "Your Personal Language Butler,\nAnywhere You Go.",
            )}
          </h1>
          <p>
            {t(
              session.settings.heroSubtitle,
              "시간과 목적에 맞는 현지 메이트를 찾아보세요.",
            )}
          </p>
          <span className="hero-location">
            <MapPin size={15} /> SEOUL, SOUTH KOREA
          </span>
        </div>
      </section>
      <section className="search-shell">
        <form className="search-card" onSubmit={find}>
          <div className="row">
            <div>
              <span className="eyebrow">FIND YOUR MATE</span>
              <h2>
                {t(
                  "这次来韩国，想做什么？",
                  "이번 한국 방문, 무엇을 함께할까요?",
                )}
              </h2>
            </div>
            <span className="verified">
              <ShieldCheck size={18} />
              {t("审核通过后上架", "심사 후 등록")}
            </span>
          </div>
          <SearchFields {...ctx} />
          <div className="search-bottom">
            <span>
              {t(
                "先选择随行翻译，确认接单后再付款。",
                "메이트 수락 후 결제합니다.",
              )}
            </span>
            <Button disabled={loading} type="submit">
              <Search size={18} />
              {loading
                ? t("正在匹配…", "검색 중…")
                : t("寻找合适的随行翻译", "메이트 찾기")}
            </Button>
          </div>
          {error && (
            <div className="notice error" role="alert">
              {error}
            </div>
          )}
        </form>
      </section>
      <div className="surface">
        {results !== null && (
          <section className="page results" id="results">
            <div className="section-top">
              <div>
                <span className="eyebrow">YOUR MATCHES</span>
                <h2>
                  {t("符合你行程的随行翻译", "일정에 맞는 메이트")}{" "}
                  <span className="count">{results.length}</span>
                </h2>
                <p>
                  {session.preview
                    ? t(
                        "以下为筛选效果演示；日期和时段不代表真实可预约档期。",
                        "아래는 검색 예시이며, 날짜와 시간은 실제 예약 가능 일정이 아닙니다.",
                      )
                    : t(
                        "已核对完整时段、陪同人数和所选服务场景。",
                        "전체 시간, 동행 인원, 선택한 서비스 상황을 확인했습니다.",
                      )}
                </p>
              </div>
              <Select
                value={search.sort}
                onChange={(v) => {
                  setSearch((s) => ({ ...s, sort: v }));
                  setResults((r) =>
                    [...r].sort((a, b) =>
                      v === "price"
                        ? a.total - b.total
                        : (b.rating || 0) - (a.rating || 0),
                    ),
                  );
                }}
                options={{
                  recommended: t("评价优先", "평점순"),
                  price: t("价格从低到高", "가격 낮은순"),
                }}
              />
            </div>
            {results.length ? (
              <div className="guide-grid">
                {results.map((g) => (
                  <article className="guide-card" key={g.id}>
                    <div className="portrait">
                      {g.image ? (
                        <img
                          src={g.image}
                          alt={g.name}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="portrait-initial">
                          {g.name.slice(0, 1)}
                        </div>
                      )}
                      <span className="portrait-tag">
                        <ShieldCheck size={14} />
                        {g.isDemo
                          ? t("演示资料", "예시 프로필")
                          : t("平台已审核", "심사 완료")}
                      </span>
                    </div>
                    <div className="guide-body">
                      <div className="row">
                        <h3>{g.name}</h3>
                        <span className="rating">
                          <Star size={14} />
                          {g.rating ? g.rating.toFixed(1) : t("新入驻", "신규")}
                          {!!g.reviewCount && <small>({g.reviewCount})</small>}
                        </span>
                      </div>
                      <p>
                        <MapPin size={14} />
                        {labels(cities)[g.city]} · {g.languages}
                      </p>
                      <div className="tags">
                        {g.purposes.map((p) => (
                          <span key={p}>{labels(purposes)[p]}</span>
                        ))}
                      </div>
                      <p className="bio-short">{g.bio}</p>
                      <div className="guide-price">
                        <div>
                          <small>{t("本次服务总价", "선택 일정 총액")}</small>
                          <strong>{money(g.total)}</strong>
                          <small>
                            {duration(search.minutes, t)}
                            {search.mode === "online"
                              ? ` · ${t("语音通话", "음성 통화")}`
                              : ` · ${Number(search.adults) + Number(search.children)}${t("人", "명")}`}
                          </small>
                        </div>
                        <button
                          className="circle-button"
                          aria-label={`${t("查看", "보기")} ${g.name}`}
                          onClick={() =>
                            navigate(
                              "/guides/" +
                                g.id +
                                "?" +
                                new URLSearchParams({
                                  ...search,
                                  purposes: search.purposes.join(","),
                                }),
                            )
                          }
                        >
                          <ArrowUpRight size={22} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty">
                <CalendarDays size={32} />
                <h3>
                  {t(
                    "这个时段暂时没有合适的随行翻译",
                    "조건에 맞는 메이트가 없습니다",
                  )}
                </h3>
                <p>
                  {t(
                    "请调整日期或偏好。你也可以联系平台寻求帮助。",
                    "날짜나 조건을 변경하거나 플랫폼에 문의하세요.",
                  )}
                </p>
                <span>{session.settings.support}</span>
              </div>
            )}
          </section>
        )}
        <section className="page scenes">
          <header className="scenes-head">
            <span className="eyebrow">WHAT WE INTERPRET</span>
            <h2>{t("需要有人替你开口的时刻", "말이 필요한 모든 순간")}</h2>
            <p>
              {t(
                "按小时预约中韩双语随行翻译。以下是最常被预约的六类场景，实际需求不限于此。",
                "시간 단위로 한·중 통역을 예약하세요. 아래는 가장 많이 찾는 여섯 가지 상황이며, 이에 한정되지 않습니다.",
              )}
            </p>
          </header>
          <div className="scene-grid">
            {Object.entries(purposes).map(([key, label], i) => {
              const I = purposeIcons[key];
              return (
                <article className="scene-card" key={key}>
                  <span className="scene-no">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="scene-top">
                    <span className="scene-icon">
                      <I size={19} strokeWidth={1.6} />
                    </span>
                    <div>
                      <h3>{t(label[0], label[1])}</h3>
                      <span className="scene-alt">{t(label[1], label[0])}</span>
                    </div>
                  </div>
                  <span className="scene-rule" />
                  <p>{t(purposeScenes[key][0], purposeScenes[key][1])}</p>
                </article>
              );
            })}
          </div>
          <p className="scenes-note">
            {t(
              "随行翻译只在现场提供语言沟通与翻译，不提供景点导览讲解，也不安排行程或代订交通住宿。",
              "통역사는 현장에서 언어 소통과 통역만 제공하며, 관광 안내·일정 구성·교통 및 숙박 예약은 하지 않습니다.",
            )}
          </p>
        </section>
        <section className="page how">
          <div>
            <span className="eyebrow">A LITTLE MORE LOCAL</span>
            <h2>
              {t(
                "把陌生的城市，\n变成熟悉的一天。",
                "낯선 도시에서,\n편안한 하루를.",
              )}
            </h2>
          </div>
          <div className="how-grid">
            {[
              [
                Search,
                "01",
                t("按需求寻找", "조건 검색"),
                t(
                  "选择日期、时间和目的，查看真实可用档期。",
                  "날짜와 목적에 맞는 가능 시간을 확인하세요.",
                ),
              ],
              [
                HeartHandshake,
                "02",
                t("双方确认安排", "함께 일정 확정"),
                t(
                  "随行翻译接受预约后，再确认付款与集合安排。",
                  "수락 후 결제하고 만날 장소를 정하세요.",
                ),
              ],
              [
                MessageCircle,
                "03",
                t("全程有记录", "모든 과정이 기록으로"),
                t(
                  "行程沟通、订单进度与售后集中在同一处。",
                  "메시지, 예약 상태, 문의를 한 곳에서.",
                ),
              ],
            ].map(([I, n, title, desc]) => (
              <div key={n}>
                <span className="step-no">{n}</span>
                <I size={23} />
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="page info-section">
          <details>
            <summary>{t("预约与服务规则", "예약 및 서비스 안내")}</summary>
            <p>{session.settings.rules}</p>
          </details>
          <details>
            <summary>{t("常见问题", "자주 묻는 질문")}</summary>
            <p>{session.settings.faq}</p>
          </details>
        </section>
      </div>
    </>
  );
}
function Auth({
  t,
  navigate,
  reloadSession,
  message,
  joining = false,
  user,
  logout,
  portal = "guest",
  returnTo,
}) {
  const adminPortal = portal === "admin";
  const landing = (role) =>
    ["admin", "support", "finance", "reviewer"].includes(role)
      ? "/admin"
      : role === "guide"
        ? "/guide"
        : "/orders";
  const safeNext = (role) =>
    typeof returnTo === "string" &&
    (/^\/(orders|messages)(?:\/|$|\?)/.test(returnTo) ||
      /^\/guides\//.test(returnTo) ||
      /^\/payments\/(success|fail)(?:\?|$)/.test(returnTo))
      ? returnTo
      : landing(role);
  const [register, setRegister] = useState(joining),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => setRegister(joining), [joining]);
  if (user)
    return (
      <div className="page empty">
        {adminPortal &&
        !["admin", "support", "finance", "reviewer"].includes(user.role)
          ? t(
              "此账户没有管理权限，请退出后使用管理账户登录。",
              "이 계정에는 관리 권한이 없습니다. 로그아웃 후 관리자 계정으로 로그인해 주세요.",
            )
          : t("你已经登录", "이미 로그인했습니다")}
        <Button onClick={() => navigate(landing(user.role))}>
          {t("进入工作区", "작업 공간으로")}
        </Button>
        <Button secondary onClick={logout}>
          {t("退出当前账户", "현재 계정 로그아웃")}
        </Button>
      </div>
    );
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      data.role = portal === "guide" ? "guide" : "guest";
      const result = await api(
        register && !adminPortal
          ? "/register"
          : adminPortal
            ? "/admin/login"
            : portal === "guide"
              ? "/guide/login"
              : "/login",
        "POST",
        data,
      );
      await reloadSession();
      message(t("欢迎来到 KiloMate", "KiloMate에 오신 것을 환영합니다"));
      navigate(safeNext(result.user.role));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="auth-layout">
      <div className="auth-photo">
        <div>
          <span className="eyebrow light">PEOPLE MAKE THE PLACE</span>
          <h1>
            {t(
              "好沟通，\n从认识一个人开始。",
              "좋은 소통은,\n한 사람을 만나는 데서.",
            )}
          </h1>
        </div>
      </div>
      <div className="auth-panel">
        <span className="eyebrow">
          {adminPortal ? "KILOMATE OPERATIONS" : "WELCOME TO KILOMATE"}
        </span>
        <h2>
          {adminPortal
            ? t("管理账户登录", "관리자 로그인")
            : register
              ? portal === "guide"
                ? t("申请成为随行翻译", "통역사 지원하기")
                : t("创建游客账户", "이용자 계정 만들기")
              : portal === "guide"
                ? t("随行翻译登录", "통역사 로그인")
                : t("游客登录", "이용자 로그인")}
        </h2>
        <p>
          {adminPortal
            ? t(
                "仅限平台授权人员。管理账户由平台创建，不开放公众注册。",
                "플랫폼 승인 담당자 전용입니다. 관리자 계정은 플랫폼이 생성하며 일반 가입은 받지 않습니다.",
              )
            : t(
                "登录后管理你的预约、时段和消息。",
                "로그인하면 예약, 일정, 메시지를 관리할 수 있습니다.",
              )}
        </p>
        <form onSubmit={submit}>
          {register && (
            <>
              <Field label={t("姓名", "이름")}>
                <input
                  name="name"
                  required
                  maxLength="60"
                  autoComplete="name"
                />
              </Field>
            </>
          )}
          <Field label={t("邮箱", "이메일")}>
            <input name="email" type="email" required autoComplete="email" />
          </Field>
          <Field label={t("密码（至少10位）", "비밀번호 (10자 이상)")}>
            <input
              name="password"
              type="password"
              required
              minLength="10"
              maxLength="128"
              autoComplete={register ? "new-password" : "current-password"}
            />
          </Field>
          {error && (
            <p className="notice error" role="alert">
              {error}
            </p>
          )}
          <Button disabled={busy} type="submit">
            {busy ? "…" : register ? t("注册", "가입") : t("登录", "로그인")}
            <ArrowRight size={17} />
          </Button>
        </form>
        {!adminPortal && (
          <button
            className="text-button"
            onClick={() => {
              setRegister(!register);
              setError("");
            }}
          >
            {register
              ? t("已有账户？登录", "이미 계정이 있나요? 로그인")
              : t("没有账户？注册", "계정 만들기")}
          </button>
        )}
      </div>
    </section>
  );
}
// The browser's copy of the price. It runs the same module the server does, on the
// rules the server just handed us, so the breakdown here is the one that will be
// charged — and the server still recomputes it and refuses a mismatch.
function useQuote(g, search, session) {
  return useMemo(() => {
    if (!g?.rate) return null;
    return quote({
      rate: g.rate,
      level: g.level,
      mode: search.mode,
      startMs: Date.parse(`${search.date}T${search.time}:00+09:00`),
      minutes: search.minutes,
      purposes: search.purposes,
      settings: session?.pricing || PRICING_DEFAULTS,
    });
  }, [g, search, session]);
}
const SURCHARGE_LABEL = {
  urgent: ["紧急预约加成（3小时内下单）", "긴급 예약 할증 (3시간 이내)"],
  night: ["夜间加成（22:00 以后开始）", "야간 할증 (22시 이후 시작)"],
  weekend: ["周末 / 节假日加成", "주말·공휴일 할증"],
  scene: ["专业场景加成", "전문 상황 할증"],
};
function QuoteBreakdown({ price, t }) {
  if (!price) return null;
  return (
    <div className="quote">
      <div className="quote-row">
        <span>
          {t("基础费用", "기본 요금")}
          <small>
            {money(price.hourly)}
            {t("/小时", "/시간")}
            {price.mode === "online" && ` × ${price.modePercent}%`} ×{" "}
            {duration(price.billedMinutes, t)}
          </small>
        </span>
        <b>{money(price.base)}</b>
      </div>
      {price.minimumApplied && (
        <p className="quote-note">
          {t(
            `不足最低计费时长，按 ${duration(price.billedMinutes, t)} 计费。`,
            `최소 과금 시간에 미달하여 ${duration(price.billedMinutes, t)} 기준으로 청구됩니다.`,
          )}
        </p>
      )}
      {price.lines.map((l) => (
        <div className="quote-row surcharge" key={l.key}>
          <span>
            {t(...(SURCHARGE_LABEL[l.key] || [l.key, l.key]))}
            <small>+{l.percent}%</small>
          </span>
          <b>+{money(l.amount)}</b>
        </div>
      ))}
    </div>
  );
}
function GuideDetail(ctx) {
  const { id, t, labels, search, navigate, user, message, session } = ctx,
    { data: g, loading, error } = useLoad("/guides/" + id);
  const [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [failure, setFailure] = useState("");
  const price = useQuote(g, search, session);
  // The server refuses an on-site booking that runs past midnight. Saying so here,
  // next to the price, beats letting someone fill the form and fail at submit.
  const startMs = Date.parse(`${search.date}T${search.time}:00+09:00`);
  const crossesMidnight =
    search.mode !== "online" &&
    new Date(startMs + 32400000).toISOString().slice(0, 10) !==
      new Date(startMs + search.minutes * 60000 - 1 + 32400000)
        .toISOString()
        .slice(0, 10);
  async function book() {
    if (!user) {
      navigate(
        "/login?next=" +
          encodeURIComponent(location.pathname + location.search),
      );
      return;
    }
    setBusy(true);
    setFailure("");
    try {
      const b = await api("/bookings", "POST", {
        ...search,
        guideId: id,
        note,
        expectedTotal: price.total,
      });
      message(t("预约申请已提交，等待随行翻译确认", "예약 신청 완료"));
      navigate("/orders/" + b.id);
    } catch (e) {
      setFailure(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="page">
      <button className="text-button" onClick={() => navigate("/")}>
        ← {t("返回搜索", "검색으로")}
      </button>
      <State loading={loading} error={error}>
        {g && (
          <div className="detail-layout">
            <div>
              <div className="profile-hero">
                <Avatar src={g.image} name={g.name} />
                <div>
                  <span className="eyebrow">YOUR LOCAL MATE</span>
                  <h1>{g.name}</h1>
                  <p>
                    <MapPin size={16} />
                    {labels(cities)[g.city]} · {g.languages}
                  </p>
                  <span className="verified">
                    <ShieldCheck size={16} />
                    {g.isDemo
                      ? t("演示资料", "예시 프로필")
                      : t("入驻审核通过", "심사 완료")}
                  </span>
                </div>
              </div>
              <div className="section-block">
                <h3>{t("认识你的随行翻译", "메이트 소개")}</h3>
                <p className="prose">{g.bio}</p>
                <div className="tags">
                  {g.purposes.map((p) => (
                    <span key={p}>{labels(purposes)[p]}</span>
                  ))}
                </div>
              </div>
              <div className="facts">
                <div>
                  <small>{t("中文水平", "중국어 수준")}</small>
                  <strong>{labels(levels)[g.chineseLevel]}</strong>
                </div>
                <div>
                  <small>{t("服务风格", "서비스 스타일")}</small>
                  <strong>{labels(styles)[g.style]}</strong>
                </div>
                <div>
                  <small>{t("最多接待", "최대 인원")}</small>
                  <strong>{g.capacity}人</strong>
                </div>
                <div>
                  <small>{t("每小时价格", "시간당 가격")}</small>
                  <strong>{money(g.rate)}</strong>
                </div>
              </div>
              <div className="section-block">
                <h3>
                  {t("真实订单评价", "실제 예약 후기")}{" "}
                  <span className="count">{g.reviewCount}</span>
                </h3>
                {g.reviews.length ? (
                  g.reviews.map((r, i) => (
                    <div className="review" key={i}>
                      <b>{r.name}</b>
                      <span>{"★".repeat(r.rating)}</span>
                      <p>{r.body}</p>
                    </div>
                  ))
                ) : (
                  <p className="muted">
                    {t("新入驻，暂时没有评价。", "아직 후기가 없습니다.")}
                  </p>
                )}
              </div>
            </div>
            <aside className="panel booking-summary">
              <span className="eyebrow">YOUR RESERVATION</span>
              <h2>{t("确认你的安排", "예약 내용 확인")}</h2>
              <div className="summary-row">
                <CalendarDays size={17} />
                {search.date}
              </div>
              <div className="summary-row">
                <Clock3 size={17} />
                {search.time} · {duration(search.minutes, t)}
                {t(" · 韩国时间", " · 한국 시간")}
              </div>
              <div className="summary-row">
                {search.mode === "online" ? (
                  <>
                    <MessageCircle size={17} />
                    {t("线上语音通话", "온라인 음성 통화")}
                  </>
                ) : (
                  <>
                    <Users size={17} />
                    {search.adults}
                    {t("位成人", "명 성인")} · {search.children}
                    {t("位儿童", "명 어린이")}
                  </>
                )}
              </div>
              <div className="tags">
                {search.purposes.map((p) => (
                  <span key={p}>{labels(purposes)[p]}</span>
                ))}
              </div>
              <Field label={t("特别要求（可选）", "요청사항 (선택)")}>
                <textarea
                  value={note}
                  maxLength="2000"
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t(
                    "集合区域、想去的地点及其他需要提前说明的事项",
                    "희망 지역, 방문 장소 등",
                  )}
                />
              </Field>
              <QuoteBreakdown price={price} t={t} />
              <div className="total-row">
                <span>{t("服务总价", "총 서비스 요금")}</span>
                <strong>{money(price?.total || 0)}</strong>
              </div>
              <p className="muted small">
                {search.mode === "online"
                  ? t(
                      "线上语音仅含实时语音翻译，不含文件翻译，也不含线下到场。如需线下陪同请另行下单。",
                      "온라인 음성은 실시간 통역만 포함하며, 문서 번역과 현장 방문은 포함되지 않습니다.",
                    )
                  : t(
                      "按团计费。门票、交通、餐饮等额外费用不包含在本次服务费中，需提前协商。",
                      "그룹 기준. 입장료, 교통비, 식비는 별도 협의합니다.",
                    )}
              </p>
              <p className="muted small">
                {(() => {
                  const terms = cancellationTerms({
                    startMs: Date.parse(
                      `${search.date}T${search.time}:00+09:00`,
                    ),
                    urgent: !!price?.urgent,
                  });
                  return terms.urgent
                    ? t(
                        "此单为紧急预约：取消不退预付款，但可免费改期一次。",
                        "긴급 예약: 취소 시 환불되지 않으며, 1회 무료 변경이 가능합니다.",
                      )
                    : t(
                        `现在取消可退 ${terms.refundPercent}%（扣除 ${terms.feePercent}% 调度费）。`,
                        `지금 취소하면 ${terms.refundPercent}% 환불됩니다 (조정료 ${terms.feePercent}% 공제).`,
                      );
                })()}
              </p>
              {crossesMidnight && (
                <div className="notice error">
                  {t(
                    "线下服务不能跨越午夜，请缩短时长或改到更早的时间。",
                    "오프라인 서비스는 자정을 넘길 수 없습니다. 시간을 줄이거나 더 이른 시각으로 바꿔 주세요.",
                  )}
                </div>
              )}
              {failure && <div className="notice error">{failure}</div>}
              <Button
                disabled={
                  busy || crossesMidnight || g.isDemo || user?.role === "guide"
                }
                onClick={book}
              >
                {busy ? "…" : t("提交预约申请", "예약 신청")}
                <ArrowRight size={17} />
              </Button>
              <p className="small muted">
                {t(
                  "随行翻译确认后付款。提交时会再次核对档期及价格。",
                  "수락 후 결제. 신청 시 가능 시간을 다시 확인합니다.",
                )}
              </p>
            </aside>
          </div>
        )}
      </State>
    </section>
  );
}
// 译员列表. The search panel answers "who is free at 10am on Thursday", which needs a
// date before it can answer anything. Someone who has just arrived on the site has no
// date yet — they want to see who is here. Same approval gate, no clock.
function Interpreters(ctx) {
  const { t, labels, navigate, setSearch } = ctx;
  const [filters, setFilters] = useState({
    city: "",
    level: "",
    purposes: "",
    mode: "",
    sort: "recommended",
  });
  const query = new URLSearchParams(
    Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
  ).toString();
  const { data, loading, error } = useLoad(
    "/interpreters" + (query ? "?" + query : ""),
  );
  const change = (k, v) => setFilters((f) => ({ ...f, [k]: v }));
  const list = data?.interpreters || [];
  return (
    <section className="page directory">
      <div className="section-top">
        <div>
          <span className="eyebrow">OUR INTERPRETERS</span>
          <h1>{t("译员列表", "통역사 목록")}</h1>
          <p className="muted">
            {t(
              "平台审核通过的全部译员。等级由平台评定，时薪按等级公示；点开任意一位可以看到详细资料。",
              "심사를 통과한 전체 통역사입니다. 등급은 플랫폼이 평가하며 시급은 등급에 따라 공시됩니다. 카드를 누르면 상세 정보를 볼 수 있습니다.",
            )}
          </p>
        </div>
      </div>
      <div className="form-grid four directory-filters">
        <Field label={t("城市", "도시")}>
          <Select
            value={filters.city}
            onChange={(v) => change("city", v)}
            options={{ "": t("全部城市", "전체 도시"), ...labels(cities) }}
            groups={[
              ["", [""]],
              ...cityGroups.map(([label, keys]) => [t(...label), keys]),
            ]}
          />
        </Field>
        <Field label={t("服务场景", "서비스 상황")}>
          <Select
            value={filters.purposes}
            onChange={(v) => change("purposes", v)}
            options={{ "": t("全部场景", "전체"), ...labels(purposes) }}
          />
        </Field>
        <Field label={t("译员等级", "통역사 등급")}>
          <Select
            value={filters.level}
            onChange={(v) => change("level", v)}
            options={{
              "": t("全部等级", "전체 등급"),
              ...Object.fromEntries(
                LEVEL_KEYS.map((k) => [
                  k,
                  `${k} · ${t(LEVELS[k].zh, LEVELS[k].ko)}`,
                ]),
              ),
            }}
          />
        </Field>
        <Field label={t("排序", "정렬")}>
          <Select
            value={filters.sort}
            onChange={(v) => change("sort", v)}
            options={{
              recommended: t("综合推荐", "추천순"),
              services: t("服务次数最多", "서비스 횟수순"),
              price: t("时薪由低到高", "시급 낮은 순"),
            }}
          />
        </Field>
      </div>
      <State loading={loading} error={error} empty={!list.length}>
        <p className="muted small">
          {t(`共 ${data?.total || 0} 位译员`, `총 ${data?.total || 0}명`)}
        </p>
        <div className="directory-grid">
          {list.map((g) => (
            <InterpreterCard
              key={g.id}
              g={g}
              t={t}
              labels={labels}
              onOpen={() => {
                // Carry the chosen city and scene into the booking search so the
                // detail page quotes against something sensible rather than a blank.
                setSearch((sch) => ({
                  ...sch,
                  city: g.city,
                  purposes: sch.purposes.length
                    ? sch.purposes
                    : [g.purposes[0]],
                }));
                navigate("/guides/" + g.id);
              }}
            />
          ))}
        </div>
      </State>
    </section>
  );
}
function LevelTag({ g, t }) {
  if (!g.level) return null;
  return (
    <span className={`level-tag ${g.level.toLowerCase()}`}>
      <Award size={13} />
      {g.level} · {t(LEVELS[g.level]?.zh || "", LEVELS[g.level]?.ko || "")}
    </span>
  );
}
function InterpreterCard({ g, t, labels, onOpen }) {
  return (
    <article className="interpreter-card">
      <button className="interpreter-open" onClick={onOpen}>
        <div className="interpreter-head">
          <Avatar src={g.image} name={g.name} />
          <div className="interpreter-id">
            <h3>{g.name}</h3>
            <LevelTag g={g} t={t} />
            <p className="muted small">
              <MapPin size={13} />
              {labels(cities)[g.city]} · {g.languages}
            </p>
          </div>
        </div>
        <div className="interpreter-stats">
          <div>
            <small>{t("评分", "평점")}</small>
            <strong>
              <Star size={13} />
              {g.rating ? g.rating.toFixed(1) : t("新入驻", "신규")}
            </strong>
          </div>
          <div>
            <small>{t("服务次数", "서비스 횟수")}</small>
            <strong>{g.serviceCount}</strong>
          </div>
          <div>
            <small>{t("小时价格", "시간당 가격")}</small>
            <strong>{money(g.rate)}</strong>
          </div>
        </div>
        <p className="bio-short">{g.bio}</p>
        <div className="tags">
          {g.purposes.map((p) => (
            <span key={p}>{labels(purposes)[p]}</span>
          ))}
        </div>
        <div className="interpreter-foot">
          <span className="mode-chip">
            <Users size={13} />
            {t("线下一对一", "오프라인 1:1")}
          </span>
          {g.offersOnline && (
            <span className="mode-chip">
              <MessageCircle size={13} />
              {t("线上语音", "온라인 음성")}
            </span>
          )}
          <span className="interpreter-more">
            {t("查看详情", "자세히 보기")}
            <ArrowUpRight size={16} />
          </span>
        </div>
      </button>
    </article>
  );
}
// 帮助中心. 《客户预订与服务方案》 written out for the customer, with the numbers read
// from the live settings rather than retyped — if the admin retunes a surcharge, this
// page changes with it instead of quietly becoming wrong.
function Help(ctx) {
  const { t, session, navigate } = ctx;
  const cfg = { ...PRICING_DEFAULTS, ...(session?.pricing || {}) };
  const rates = session?.levelRates || {};
  const hhmm = (m) =>
    `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

  const Section = ({ icon: Icon, title, children }) => (
    <section className="help-block">
      <h2>
        <Icon size={19} />
        {title}
      </h2>
      {children}
    </section>
  );
  const Table = ({ head, rows }) => (
    <div className="help-table">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <section className="page help">
      <div className="section-top">
        <div>
          <span className="eyebrow">HELP CENTRE</span>
          <h1>{t("帮助中心", "도움말 센터")}</h1>
          <p className="muted">
            {t(
              "预约方式、计费规则、取消与改期，以及线上语音服务的全部说明。所有时间均为韩国时间。",
              "예약 방법, 요금 규정, 취소·변경, 온라인 음성 서비스 안내입니다. 모든 시간은 한국 시간 기준입니다.",
            )}
          </p>
        </div>
      </div>

      <Section icon={LifeBuoy} title={t("两种服务模式", "두 가지 서비스 방식")}>
        <Table
          head={[
            t("模式", "방식"),
            t("适用场景", "이용 상황"),
            t("服务形式", "서비스 형태"),
            t("价格", "요금"),
          ]}
          rows={[
            [
              <b key="a">{t("线下一对一", "오프라인 1:1")}</b>,
              t(
                "医院就诊、行政办理、看房租房、商务拜访等需要到场的场景",
                "병원 진료, 행정 처리, 부동산, 비즈니스 방문 등 현장이 필요한 상황",
              ),
              t("译员到现场，全程翻译", "통역사가 현장에서 전 과정 통역"),
              t("标准价格", "표준 요금"),
            ],
            [
              <b key="b">{t("线上语音通话", "온라인 음성 통화")}</b>,
              t(
                "简单咨询、电话沟通、远程确认，或不便到场、预算有限时",
                "간단한 문의, 전화 소통, 원격 확인, 방문이 어렵거나 예산이 제한적일 때",
              ),
              t("通过平台语音通话实时翻译", "플랫폼 음성 통화로 실시간 통역"),
              t(
                `线下价格的 ${cfg.onlinePercent}%`,
                `오프라인 요금의 ${cfg.onlinePercent}%`,
              ),
            ],
          ]}
        />
        <p className="help-note">
          {t(
            "线上语音仅包含实时语音翻译，不含文件翻译，也不含线下到场。若后续需要线下陪同，须另行下单，已产生的线上费用不抵扣线下费用。",
            "온라인 음성은 실시간 통역만 포함하며 문서 번역과 현장 방문은 포함되지 않습니다. 이후 현장 동행이 필요하면 별도로 예약해야 하며, 이미 발생한 온라인 요금은 공제되지 않습니다.",
          )}
        </p>
      </Section>

      <Section icon={Award} title={t("译员等级与时薪", "통역사 등급과 시급")}>
        <p>
          {t(
            "每位译员由平台审核评级，时薪按等级公示。专业场景的加成也与等级有关。",
            "모든 통역사는 플랫폼 심사를 거쳐 등급이 정해지며, 시급은 등급에 따라 공시됩니다.",
          )}
        </p>
        <Table
          head={[
            t("等级", "등급"),
            t("称谓", "명칭"),
            t("服务定位", "담당 범위"),
            t("标准时薪", "표준 시급"),
          ]}
          rows={LEVEL_KEYS.map((k) => [
            <b key={k}>{k}</b>,
            t(LEVELS[k].zh, LEVELS[k].ko),
            t(...LEVELS[k].scope),
            money(rates[k] ?? LEVELS[k].rate) + t("/小时", "/시간"),
          ])}
        />
        <p className="help-note">
          {t(
            "个别译员的实际时薪可能由平台单独核定，以译员页面显示的价格为准。",
            "개별 통역사의 실제 시급은 플랫폼이 따로 정할 수 있으며, 프로필에 표시된 가격이 기준입니다.",
          )}
        </p>
      </Section>

      <Section
        icon={Timer}
        title={t("预约时间与紧急单", "예약 시간과 긴급 예약")}
      >
        <ul className="help-list">
          <li>
            {t(
              `常规预约：下单时预约时间须至少提前 ${cfg.urgentHours} 小时，按标准时薪计费，无额外加成。`,
              `일반 예약: 서비스 시작 ${cfg.urgentHours}시간 전까지 예약해야 하며, 표준 시급으로 추가 할증 없이 청구됩니다.`,
            )}
          </li>
          <li>
            {t(
              `紧急预约：预约时间在 ${cfg.urgentHours} 小时以内的订单为紧急单，加收 ${cfg.urgentPercent}% 紧急服务费。紧急单优先派单，但不保证一定能匹配到译员；若无人接单将自动退款。`,
              `긴급 예약: 시작까지 ${cfg.urgentHours}시간 미만이면 긴급 예약으로 ${cfg.urgentPercent}% 할증이 붙습니다. 우선 배정되지만 매칭을 보장하지는 않으며, 수락한 통역사가 없으면 자동 환불됩니다.`,
            )}
          </li>
        </ul>
      </Section>

      <Section icon={Wallet} title={t("计费规则", "요금 규정")}>
        <ul className="help-list">
          <li>
            <b>{t("最低计费时长", "최소 과금 시간")}</b>：
            {t(
              `线下每单最低按 ${cfg.minOnsiteMinutes / 60} 小时计费；线上语音每单最低按 ${cfg.minOnlineMinutes} 分钟计费。`,
              `오프라인은 최소 ${cfg.minOnsiteMinutes / 60}시간, 온라인 음성은 최소 ${cfg.minOnlineMinutes}분부터 청구됩니다.`,
            )}
          </li>
          <li>
            <b>{t("超时计费", "초과 시간")}</b>：
            {t(
              `译员在服务开始和结束时各确认一次，平台记录真实时刻，双方都能在订单页看到。超出预约时长 ${cfg.overtimeGraceMinutes} 分钟以内不计费；超过的部分按时薪以实际分钟数累计，若落在夜间或节假日，按相应加成另行计算。超时费用不计入原订单付款，由平台另行联系补交。`,
              `통역사가 서비스 시작과 종료 시 각각 확인하며, 플랫폼이 실제 시각을 기록해 양측 모두 주문 화면에서 확인할 수 있습니다. 예약 시간을 ${cfg.overtimeGraceMinutes}분 이내로 초과한 경우에는 과금하지 않으며, 그 이상은 시급 기준으로 실제 분 단위 가산됩니다. 야간·공휴일에 해당하면 할증이 적용됩니다. 초과 요금은 원래 결제에 포함되지 않고 플랫폼이 별도로 안내합니다.`,
            )}
          </li>
          <li>
            <b>{t("提前结束", "조기 종료")}</b>：
            {t(
              "实际时长短于预约时长的，仍按预约时长计费，不退差额。",
              "실제 이용 시간이 예약 시간보다 짧아도 예약 시간 기준으로 청구되며 차액은 환불되지 않습니다.",
            )}
          </li>
          <li>
            <b>{t("时段加成", "시간대 할증")}</b>：
            {t(
              `${hhmm(cfg.nightFromMinute)} 以后开始的服务加收 ${cfg.nightPercent}%；周末及法定节假日加收 ${cfg.weekendPercent}%。紧急加成与时段加成可叠加。`,
              `${hhmm(cfg.nightFromMinute)} 이후 시작하면 ${cfg.nightPercent}%, 주말·공휴일은 ${cfg.weekendPercent}% 할증입니다. 긴급 할증과 중복 적용됩니다.`,
            )}
          </li>
          <li>
            <b>{t("场景加成", "상황 할증")}</b>：
            {t(
              "涉及医疗、医美、商务谈判等专业场景，按译员等级和场景复杂度加收 20%–50%，须在下单前明确展示。",
              "의료, 미용·성형, 비즈니스 협상 등 전문 상황은 통역사 등급과 난이도에 따라 20%–50% 할증되며, 예약 전에 명확히 표시됩니다.",
            )}
          </li>
          <li>
            <b>{t("服务距离与交通", "서비스 거리와 교통")}</b>：
            {t(
              "超出约定服务范围的费用按订单页公示执行；订单页未明确标注时，客户不另行承担译员的交通和餐费，译员也不得擅自加收。",
              "약정한 서비스 범위를 벗어나는 비용은 주문 화면에 공시된 대로 적용됩니다. 주문 화면에 명시되지 않은 경우 고객은 통역사의 교통비와 식비를 따로 부담하지 않으며, 통역사가 임의로 청구할 수 없습니다.",
            )}
          </li>
        </ul>
        <p className="help-note">
          {t(
            "下单前的页面会把每一项加成单独列出，你看到的总价就是支付的总价。",
            "예약 전 화면에 모든 할증 항목이 따로 표시되며, 보이는 금액이 결제 금액입니다.",
          )}
        </p>
      </Section>

      <Section icon={CalendarDays} title={t("预订流程", "예약 절차")}>
        <ol className="help-steps">
          {[
            t("选择服务模式", "서비스 방식 선택"),
            t("选择城市与场景", "도시·상황 선택"),
            t("选择日期与时长", "날짜·시간 선택"),
            t("查看报价明细", "요금 내역 확인"),
            t("提交预约申请", "예약 신청"),
            t("平台匹配译员", "통역사 배정"),
            t("译员确认后付款", "통역사 수락 후 결제"),
            t("服务开始", "서비스 시작"),
            t("核实服务时长", "실제 시간 확인"),
            t("完成结算", "정산 완료"),
          ].map((step, i) => (
            <li key={i}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {step}
            </li>
          ))}
        </ol>
      </Section>

      <Section icon={AlertTriangle} title={t("取消与改期", "취소와 일정 변경")}>
        <Table
          head={[t("情形", "상황"), t("处理方式", "처리 방식")]}
          rows={[
            [
              t("提前 24 小时以上取消", "24시간 이전 취소"),
              t("全额退款", "전액 환불"),
            ],
            [
              t("提前 3–24 小时取消", "3–24시간 전 취소"),
              t("退还 80%，扣除 20% 调度费", "80% 환불, 조정료 20% 공제"),
            ],
            [
              t("提前 3 小时以内取消", "3시간 이내 취소"),
              t("退还 50%，扣除 50% 调度费", "50% 환불, 조정료 50% 공제"),
            ],
            [
              t("紧急单取消", "긴급 예약 취소"),
              t("不退预付款，但可改期一次", "환불 불가, 1회 일정 변경 가능"),
            ],
            [
              t("译员迟到超过 30 分钟", "통역사가 30분 이상 지각"),
              t("可免费改期或全额退款", "무료 일정 변경 또는 전액 환불"),
            ],
            [
              t("平台未成功匹配译员", "플랫폼이 통역사를 배정하지 못한 경우"),
              t("全额退款", "전액 환불"),
            ],
          ]}
        />
        <p className="help-note">
          {t(
            "若两条规则同时适用（例如紧急单也属于不足 3 小时取消），按「紧急单取消」的专门规则处理。法律另有强制规定的，从其规定。",
            "두 규정이 동시에 적용되는 경우(예: 긴급 예약이면서 3시간 이내 취소), 「긴급 예약 취소」 규정을 우선 적용합니다. 법률에 강행 규정이 있으면 그에 따릅니다.",
          )}
        </p>
        <p className="help-note">
          {t(
            "订单页面会显示现在取消能退多少。已付款订单的退款由平台人工核对后原路退回。",
            "주문 화면에 지금 취소할 경우의 환불 금액이 표시됩니다. 결제가 완료된 주문은 플랫폼 확인 후 원결제 수단으로 환불됩니다.",
          )}
        </p>
      </Section>

      <Section
        icon={PhoneCall}
        title={t("线上语音服务说明", "온라인 음성 서비스 안내")}
      >
        <ul className="help-list">
          <li>
            {t(
              "仅限语音翻译：不包含线下到场、文件翻译，以及代打电话以外的代办服务。",
              "음성 통역 전용: 현장 방문, 문서 번역, 대리 전화 외의 대행 업무는 포함되지 않습니다.",
            )}
          </li>
          <li>
            {t(
              "通话质量：请保证网络稳定；因客户网络问题导致通话中断，已发生时长照常计费。",
              "통화 품질: 안정적인 네트워크가 필요하며, 고객 측 문제로 통화가 끊긴 경우 이미 사용한 시간은 그대로 청구됩니다.",
            )}
          </li>
          <li>
            {t(
              "隐私保护：通话内容受平台保密规则约束，译员不得录音、截图或外传。",
              "개인정보 보호: 통화 내용은 플랫폼 비밀유지 규정의 적용을 받으며, 통역사는 녹음·캡처·외부 공유를 할 수 없습니다.",
            )}
          </li>
        </ul>
      </Section>

      <Section icon={ShieldCheck} title={t("客户须知", "이용자 안내")}>
        <ul className="help-list">
          <li>
            {t(
              "请如实填写服务场景、地点和语种需求，以便匹配合适的译员。",
              "적합한 통역사를 배정할 수 있도록 상황, 장소, 언어를 정확히 입력해 주세요.",
            )}
          </li>
          <li>
            {t(
              "涉及医疗、法律、合同签署等专业事项，译员仅提供语言翻译，不提供专业建议。",
              "의료, 법률, 계약 등 전문 사안에서 통역사는 언어 통역만 제공하며 전문적인 조언은 하지 않습니다.",
            )}
          </li>
          <li>
            {t(
              "译员交通费用已综合在定价中，无需另付餐费或交通费，除非订单页面明确标注。",
              "통역사의 교통비는 요금에 포함되어 있으며, 주문 화면에 명시되지 않는 한 식비·교통비를 따로 지불할 필요가 없습니다.",
            )}
          </li>
          <li>
            {t(
              "请勿绕过平台与译员私下交易，否则平台无法提供售后保障。",
              "플랫폼을 거치지 않고 통역사와 직접 거래하면 사후 보장을 받을 수 없습니다.",
            )}
          </li>
          <li>
            {t(
              "如对服务不满意，可在服务结束后 24 小时内提交反馈，平台将核实处理。",
              "서비스에 만족하지 못한 경우 종료 후 24시간 이내에 의견을 보내 주시면 플랫폼이 확인 후 처리합니다.",
            )}
          </li>
        </ul>
      </Section>

      <div className="help-foot">
        <Button onClick={() => navigate("/interpreters")}>
          {t("浏览译员列表", "통역사 목록 보기")}
          <ArrowRight size={17} />
        </Button>
        <button className="text-button" onClick={() => navigate("/terms")}>
          {t("服务条款", "서비스 이용약관")}
        </button>
        <button className="text-button" onClick={() => navigate("/refund")}>
          {t("取消与退款政策", "취소 및 환불 정책")}
        </button>
      </div>
    </section>
  );
}
function Orders(ctx) {
  const { t, navigate, revision, user } = ctx,
    { data, loading, error } = useLoad("/bookings", revision);
  return (
    <section className="page">
      <div className="section-top">
        <div>
          <span className="eyebrow">YOUR JOURNEY</span>
          <h1>{t("我的订单", "내 예약")}</h1>
          <p>
            {t(
              "跟进预约，沟通安排，查看服务进度。",
              "예약 진행 상황과 메시지를 확인하세요.",
            )}
          </p>
        </div>
        {user.role === "guest" && (
          <Button onClick={() => navigate("/")}>
            {t("寻找随行翻译", "메이트 찾기")}
            <Plus size={17} />
          </Button>
        )}
      </div>
      <State loading={loading} error={error} empty={data?.length === 0}>
        <div className="order-list">
          {data?.map((b) => (
            <OrderCard key={b.id} b={b} {...ctx} />
          ))}
        </div>
      </State>
    </section>
  );
}
function OrderCard({ b, t, navigate }) {
  return (
    <button className="order-card" onClick={() => navigate("/orders/" + b.id)}>
      <div className="order-date">
        <CalendarDays size={22} />
        <strong>{kst(b.start).split(" ")[0]}</strong>
      </div>
      <div className="order-main">
        <div className="row">
          <h3>{b.guideName}</h3>
          <Badge status={b.status} t={t} />
        </div>
        <p>
          {cities[b.city]?.[0]} · {kst(b.start)} — {kst(b.end).split(" ")[1]} ·{" "}
          {b.adults + b.children}人
        </p>
        <span className="small muted">
          {b.purposes.map((p) => purposes[p][0]).join(" / ")} ·{" "}
          {b.id.slice(0, 8)}
        </span>
      </div>
      <div className="order-right">
        <strong>{money(b.total)}</strong>
        {b.overtime_amount > 0 && (
          <span className="order-overtime">
            {t("超时待补", "초과 미수")} +{money(b.overtime_amount)}
          </span>
        )}
        <ChevronRight size={20} />
      </div>
    </button>
  );
}
// 服务计时. The interpreter's 「确认服务开始」 and 「申请结束服务」 stamp the real clock,
// and this is the record both sides read before the guest confirms. Nothing here is
// editable: it is the evidence, and the guest confirming it is what makes any overtime
// owed. A disagreement goes through 售后 / 问题反馈, not through changing the numbers.
function ServiceClock({ b, t, isGuest = true }) {
  if (
    !b.started_at &&
    !["in_service", "completion_pending", "completed"].includes(b.status)
  )
    return null;
  const booked = b.minutes || Math.round((b.end - b.start) / 60000);
  const over = b.overtime_minutes || 0;
  // 「译员迟到超过30分钟：客户可选择免费改期或全额退款」. The stamped start is what
  // decides it, so the rule stops being something the customer has to argue for.
  const lateMinutes = b.started_at
    ? Math.round((b.started_at - b.start) / 60000)
    : 0;
  const veryLate = lateMinutes > LATE_GRACE_MINUTES;
  const row = (label, value, strong = false) => (
    <div className="clock-row">
      <span>{label}</span>
      {strong ? <strong>{value}</strong> : <b>{value}</b>}
    </div>
  );
  return (
    <div className={over > 0 ? "service-clock over" : "service-clock"}>
      <h3>
        <Timer size={17} />
        {t("服务计时记录", "서비스 시간 기록")}
      </h3>
      {row(
        t("预约时段", "예약 시간"),
        `${kst(b.start)} — ${hm2(b.end)} · ${duration(booked, t)}`,
      )}
      {row(
        t("实际开始", "실제 시작"),
        b.started_at
          ? `${kst(b.started_at)}${
              lateMinutes > 0
                ? t(`（迟 ${lateMinutes} 分钟）`, ` (${lateMinutes}분 지연)`)
                : ""
            }`
          : t("未记录", "기록 없음"),
      )}
      {row(
        t("实际结束", "실제 종료"),
        b.finished_at ? kst(b.finished_at) : t("进行中", "진행 중"),
      )}
      {!!b.actual_minutes &&
        row(t("实际时长", "실제 소요"), duration(b.actual_minutes, t))}
      {veryLate && (
        <div className="notice error clock-late">
          {t(
            `译员比预约时间迟到 ${lateMinutes} 分钟（超过 ${LATE_GRACE_MINUTES} 分钟）。按规则你可以选择免费改期或全额退款，请通过「售后 / 问题反馈」提出。`,
            `통역사가 예약 시각보다 ${lateMinutes}분 지연했습니다 (${LATE_GRACE_MINUTES}분 초과). 규정에 따라 무료 일정 변경 또는 전액 환불을 선택할 수 있으니 「사후 지원」으로 알려 주세요.`,
          )}
        </div>
      )}
      {b.finished_at && over > 0 ? (
        <>
          {row(
            t("超出预约", "예약 초과"),
            `${duration(over, t)}${
              b.overtime?.graceMinutes
                ? t(
                    ` · 宽限 ${b.overtime.graceMinutes} 分钟，按 ${duration(b.overtime.billableMinutes, t)} 计费`,
                    ` · 유예 ${b.overtime.graceMinutes}분, ${duration(b.overtime.billableMinutes, t)} 과금`,
                  )
                : ""
            }`,
          )}
          {b.overtime?.lines?.map((l) => (
            <div className="clock-row sub" key={l.key}>
              <span>{t(...(SURCHARGE_LABEL[l.key] || [l.key, l.key]))}</span>
              <b>+{money(l.amount)}</b>
            </div>
          ))}
          {row(t("需补交", "추가 결제 필요"), money(b.overtime_amount), true)}
          <p className="clock-note">
            {b.status === "completion_pending"
              ? isGuest
                ? t(
                    "请核对以上时间。确认完成即表示你同意这笔超时费用；如有异议，请先通过「售后 / 问题反馈」提出，不要点确认。",
                    "위 시간을 확인해 주세요. 완료를 확인하면 초과 요금에 동의하는 것이 됩니다. 이의가 있으면 완료를 누르지 말고 「사후 지원」으로 먼저 알려 주세요.",
                  )
                : t(
                    "等待游客核对并确认这段时间。超时费用由平台向游客收取后与你结算。",
                    "이용자가 시간을 확인하기를 기다리는 중입니다. 초과 요금은 플랫폼이 이용자에게서 받은 뒤 정산됩니다.",
                  )
              : t(
                  "超时费用不包含在原订单付款中，平台会另行联系安排补款。",
                  "초과 요금은 원래 결제에 포함되지 않으며, 플랫폼이 별도로 안내합니다.",
                )}
          </p>
        </>
      ) : b.finished_at ? (
        <p className="clock-note">
          {t(
            "未超出预约时长，无需补交费用。服务不足预约时长的，按预约时长计费。",
            "예약 시간을 초과하지 않아 추가 요금이 없습니다. 예약 시간보다 짧게 이용한 경우에도 예약 시간 기준으로 청구됩니다.",
          )}
        </p>
      ) : (
        <p className="clock-note">
          {t(
            "结束时按实际时长核对；超出预约时长的部分会按规则计费。",
            "종료 시 실제 시간으로 확인하며, 예약 시간을 초과한 부분은 규정에 따라 청구됩니다.",
          )}
        </p>
      )}
    </div>
  );
}
function OrderDetail(ctx) {
  const { id, t, user, revision, refresh, message, session, navigate } = ctx,
    { data: b, loading, error } = useLoad("/bookings/" + id, revision);
  const [busy, setBusy] = useState(false),
    [failure, setFailure] = useState(""),
    [text, setText] = useState(""),
    [caseOpen, setCaseOpen] = useState(false),
    [refundKey, setRefundKey] = useState(() => crypto.randomUUID());
  async function act(action, data = {}) {
    setBusy(true);
    setFailure("");
    try {
      const result = await api(
        `/bookings/${id}/${action}`,
        "POST",
        action === "checkout" && nativeApp ? { ...data, client: "app" } : data,
      );
      if (action === "checkout") {
        await openCheckout(result.url);
        return true;
      }
      if (action === "refund-online") setRefundKey(crypto.randomUUID());
      refresh();
      message(t("操作已保存", "저장했습니다"));
      return true;
    } catch (e) {
      setFailure(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  const formData = (e) => Object.fromEntries(new FormData(e.currentTarget));
  if (loading && !b)
    return (
      <div className="page">
        <State loading />
      </div>
    );
  if (error) return <div className="page notice error">{error}</div>;
  if (!b) return null;
  const isGuest = b.guest_id === user.id,
    isGuide = b.guide_user === user.id,
    finance = ["admin", "finance"].includes(user.role),
    operator = ["admin", "support"].includes(user.role),
    net = Math.max(
      0,
      b.total -
        b.refund -
        Math.round((b.commission * (b.total - b.refund)) / b.total),
    );
  return (
    <section className="page">
      <button className="text-button" onClick={() => navigate("/orders")}>
        ← {t("订单列表", "예약 목록")}
      </button>
      <div className="section-top">
        <div>
          <span className="eyebrow">
            BOOKING {b.id.slice(0, 8).toUpperCase()}
          </span>
          <h1>
            {b.guideName} · {cities[b.city][0]}
          </h1>
          <p>
            {kst(b.start)} — {kst(b.end)}（韩国时间）
          </p>
        </div>
        <Badge status={b.status} t={t} />
      </div>
      {failure && (
        <div className="notice error" role="alert">
          {failure}
        </div>
      )}
      <div className="detail-layout">
        <div>
          <div className="panel">
            <div className="facts">
              <div>
                <small>{t("游客", "이용자")}</small>
                <strong>{b.guestName}</strong>
              </div>
              <div>
                <small>{t("人数", "인원")}</small>
                <strong>
                  {b.adults}成人 / {b.children}儿童
                </strong>
              </div>
              <div>
                <small>{t("目的", "상황")}</small>
                <strong>
                  {b.purposes.map((p) => purposes[p][0]).join(" / ")}
                </strong>
              </div>
              <div>
                <small>{t("集合地点", "만날 장소")}</small>
                <strong>
                  {b.meeting ||
                    t("请在订单消息中确认", "예약 대화에서 확인해 주세요")}
                </strong>
              </div>
            </div>
            <h3>{t("特别要求", "요청 사항")}</h3>
            <p className="prose">
              {b.note || t("无特别要求", "요청 사항 없음")}
            </p>
            <ServiceClock b={b} t={t} isGuest={isGuest} />
            {b.expires &&
              ["requested", "awaiting_payment"].includes(b.status) && (
                <div className="notice">
                  {b.status === "requested"
                    ? t("随行翻译响应", "통역사 응답")
                    : t("付款", "결제")}
                  {t("截止时间：", " 마감 시각: ")}
                  {kst(b.expires)}。超时后自动关闭。
                </div>
              )}
            <div className="actions">
              {isGuide && b.status === "requested" && (
                <>
                  <Button disabled={busy} onClick={() => act("accept")}>
                    {t("接受预约", "수락")}
                  </Button>
                  <Button
                    secondary
                    disabled={busy}
                    onClick={() =>
                      act("reject", {
                        reason: t(
                          "随行翻译无法承接",
                          "통역사가 수락할 수 없음",
                        ),
                      })
                    }
                  >
                    {t("拒绝", "거절")}
                  </Button>
                </>
              )}
              {isGuide && b.status === "confirmed" && (
                <Button disabled={busy} onClick={() => act("start")}>
                  确认服务开始
                </Button>
              )}
              {isGuide && b.status === "in_service" && (
                <Button disabled={busy} onClick={() => act("finish")}>
                  申请结束服务
                </Button>
              )}
              {isGuest && b.status === "completion_pending" && (
                <Button disabled={busy} onClick={() => act("complete")}>
                  确认服务完成
                </Button>
              )}
              <Button secondary onClick={() => setCaseOpen(!caseOpen)}>
                售后 / 问题反馈
              </Button>
            </div>
            {["requested", "awaiting_payment", "confirmed"].includes(
              b.status,
            ) && (
              <details className="action-detail">
                <summary>{t("取消预约", "예약 취소")}</summary>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    act("cancel", formData(e));
                  }}
                >
                  <Field label={t("取消原因", "취소 사유")}>
                    <input name="reason" required />
                  </Field>
                  <p className="small muted">
                    未付款可直接取消；已付款将提交取消申请，退款需平台处理。
                  </p>
                  <Button danger disabled={busy}>
                    提交取消
                  </Button>
                </form>
              </details>
            )}
            {isGuest && b.status === "awaiting_payment" && (
              <div className="section-block">
                <h3>{t("付款安排", "결제 안내")}</h3>
                {session.payments?.enabled ? (
                  <div className="panel">
                    <p>
                      {session.payments.mode === "test"
                        ? t(
                            "支付测试环境：不会真实扣款。",
                            "결제 테스트 환경입니다. 실제로 결제되지 않습니다.",
                          )
                        : t(
                            "前往支付机构的安全收银台付款。",
                            "결제사의 보안 결제창으로 이동합니다.",
                          )}
                    </p>
                    <p>应付 {money(b.total)} · 金额以订单为准</p>
                    {["confirming", "unknown"].includes(
                      b.onlinePayment?.state,
                    ) ? (
                      <p className="notice">
                        付款结果正在核对，档期暂时保留，请勿重复付款。
                      </p>
                    ) : (
                      <Button disabled={busy} onClick={() => act("checkout")}>
                        前往收银台付款
                      </Button>
                    )}
                    {b.onlinePayment && (
                      <Button
                        secondary
                        disabled={busy}
                        onClick={() => act("payment-sync")}
                      >
                        刷新支付结果
                      </Button>
                    )}
                  </div>
                ) : !session.manualPayments ||
                  !session.settings.paymentInstructions ? (
                  <div className="notice">
                    在线收款尚未开通，人工收款尚未开放。请联系平台确认后续安排，请勿自行转账。预约到期会释放档期。
                  </div>
                ) : (
                  <>
                    <p className="prose">
                      {session.settings.paymentInstructions}
                    </p>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        act("payment-report", formData(e));
                      }}
                    >
                      <Field label={t("实际转账参考号", "실제 송금 참조번호")}>
                        <input name="reference" required />
                      </Field>
                      <Field label={t("补充凭证说明", "추가 증빙 설명")}>
                        <textarea name="evidence" />
                      </Field>
                      <p className="small muted">
                        提交凭证不会自动确认付款，请及时联系平台在截止时间前核对。
                      </p>
                      <Button disabled={busy}>
                        {t("提交到账核对", "입금 확인 요청")}
                      </Button>
                    </form>
                  </>
                )}
              </div>
            )}
            {b.changes
              .filter((c) => c.status === "pending")
              .map((c) => (
                <div className="notice" key={c.id}>
                  <b>{t("改期方案", "일정 변경 제안")}</b>
                  <p>
                    {kst(c.start)} — {kst(c.end)} ·{" "}
                    {c.meeting || t("集合地点另议", "만날 장소 추후 협의")}
                  </p>
                  <p>{c.reason}</p>
                  <p>
                    {t("游客", "이용자")}：
                    {c.guest_ok
                      ? t("已同意", "동의함")
                      : t("待确认", "확인 대기")}{" "}
                    / {t("随行翻译", "통역사")}：
                    {c.guide_ok
                      ? t("已同意", "동의함")
                      : t("待确认", "확인 대기")}
                  </p>
                  {(isGuest || isGuide) && (
                    <div className="actions">
                      <Button
                        disabled={busy}
                        onClick={() =>
                          act("respond-change", {
                            changeId: c.id,
                            accept: true,
                          })
                        }
                      >
                        同意改期
                      </Button>
                      <Button
                        secondary
                        disabled={busy}
                        onClick={() =>
                          act("respond-change", {
                            changeId: c.id,
                            accept: false,
                          })
                        }
                      >
                        保留原安排
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            {caseOpen && (
              <form
                className="section-block"
                onSubmit={(e) => {
                  e.preventDefault();
                  act("case", formData(e)).then(
                    (ok) => ok && setCaseOpen(false),
                  );
                }}
              >
                <h3>{t("提交售后申请", "분쟁 접수")}</h3>
                <Field label={t("类型", "유형")}>
                  <select name="kind">
                    <option value="complaint">
                      {t("投诉或服务问题", "불만 또는 서비스 문제")}
                    </option>
                    <option value="refund">{t("退款申请", "환불 신청")}</option>
                    <option value="review_appeal">
                      {t("评价申诉", "후기 이의 신청")}
                    </option>
                  </select>
                </Field>
                <Field label={t("问题说明", "문제 설명")}>
                  <textarea name="body" required />
                </Field>
                <Field label={t("证据说明或链接", "증빙 설명 또는 링크")}>
                  <textarea name="evidence" />
                </Field>
                <Button disabled={busy}>
                  {t("提交平台处理", "플랫폼에 접수")}
                </Button>
              </form>
            )}
            {isGuest && b.status === "completed" && !b.review && (
              <form
                className="section-block"
                onSubmit={(e) => {
                  e.preventDefault();
                  act("review", formData(e));
                }}
              >
                <h3>{t("评价这次服务", "이번 서비스 후기")}</h3>
                <Field label={t("评分", "평점")}>
                  <select name="rating">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {"★".repeat(n)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={t("体验评价", "이용 후기")}>
                  <textarea name="body" required />
                </Field>
                <Button disabled={busy}>{t("发布评价", "후기 등록")}</Button>
              </form>
            )}
            {b.review && (
              <div className="section-block">
                <h3>{t("订单评价", "예약 후기")}</h3>
                <p>
                  {"★".repeat(b.review.rating)} · {b.review.body}
                </p>
                {!b.review.visible && (
                  <p className="notice">
                    该评价已隐藏：{b.review.moderation_note}
                    。可通过售后入口申诉。
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="panel messages">
            <h3>
              <MessageCircle size={19} /> 预约专属会话
            </h3>
            {b.conversationId && (isGuest || isGuide) ? (
              <>
                <p>
                  此窗口仅对应本次预约。集合地点、行程与服务要求都可以在会话中确认。
                </p>
                <Button
                  onClick={() => navigate("/messages/" + b.conversationId)}
                >
                  打开与{isGuest ? b.guideName : b.guestName}的聊天
                </Button>
              </>
            ) : (
              <p className="muted">
                {isGuest || isGuide
                  ? t(
                      "随行翻译确认接单后，系统会自动为双方开启独立会话。",
                      "통역사가 예약을 수락하면 양측 전용 대화가 자동으로 열립니다.",
                    )
                  : t(
                      "聊天不向财务或其他账户开放。客服处理售后时须记录调阅原因。",
                      "대화는 재무나 다른 계정에 공개되지 않습니다. 고객지원이 분쟁을 처리할 때에는 열람 사유를 기록해야 합니다.",
                    )}
              </p>
            )}
          </div>
          {operator &&
            b.conversationId &&
            !isGuest &&
            !isGuide &&
            b.cases.some((c) => c.status === "open") && (
              <ChatAudit conversationId={b.conversationId} t={t} />
            )}
          {!!b.cases.length && (
            <div className="panel">
              <h3>{t("售后记录", "분쟁 기록")}</h3>
              {b.cases.map((c) => (
                <div className="section-block" key={c.id}>
                  <Badge status={c.status} t={t} />
                  <p>{c.body}</p>
                  <small>{c.evidence}</small>
                  {c.resolution && <p>处理结果：{c.resolution}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
        <aside>
          <div className="panel financial">
            <span className="eyebrow">ORDER SUMMARY</span>
            <h3>{t("费用与进度", "금액 및 진행")}</h3>
            <div className="total-row">
              <span>{t("订单服务费", "서비스 금액")}</span>
              <strong>{money(b.total)}</strong>
            </div>
            <div className="summary-line">
              <span>{t("付款状态", "결제 상태")}</span>
              <b>{pick(payLabels, b.payment_status, t)}</b>
            </div>
            <div className="summary-line">
              <span>{t("已登记退款", "등록된 환불")}</span>
              <b>{money(b.refund)}</b>
            </div>
            {(isGuide || finance) && (
              <>
                <div className="summary-line">
                  <span>{t("原订单平台佣金", "원 예약 플랫폼 수수료")}</span>
                  <b>{money(b.commission)}</b>
                </div>
                <div className="summary-line">
                  <span>
                    {t("退款调整后随行翻译应收", "환불 반영 후 통역사 수령액")}
                  </span>
                  <b>{money(net)}</b>
                </div>
                <div className="summary-line">
                  <span>{t("结算状态", "정산 상태")}</span>
                  <b>{pick(settleLabels, b.settlement_status, t)}</b>
                </div>
              </>
            )}
            <p className="small muted">
              成交价格已随订单保存。后续资料改价不会改变本单费用。
            </p>
          </div>
          {finance && (
            <div className="panel">
              <h3>{t("财务操作", "재무 작업")}</h3>
              <p className="small muted">
                在线支付订单可通过支付机构原路退款；人工收付款与随行翻译结算仍需登记实际流水。
              </p>
              {b.onlinePayment && (
                <div className="section-block">
                  <p>
                    支付渠道：Toss Payments ·{" "}
                    {b.onlinePayment.mode === "test"
                      ? t("测试", "테스트")
                      : t("正式", "실결제")}
                  </p>
                  <Button
                    secondary
                    disabled={busy}
                    onClick={() => act("payment-sync")}
                  >
                    向支付渠道核对状态
                  </Button>
                  {b.onlinePayment.refundPending && (
                    <p className="notice">
                      退款正在核对，请勿重复发起。结算已暂停。
                    </p>
                  )}
                  {["paid", "partially_refunded"].includes(b.payment_status) &&
                    b.settlement_status !== "paid" && (
                      <details className="action-detail">
                        <summary>
                          {t("发起原路退款", "원결제 수단 환불")}
                        </summary>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const d = formData(e);
                            act("refund-online", {
                              ...d,
                              requestKey: refundKey,
                              cancel: d.cancel === "on",
                            });
                          }}
                        >
                          <Field
                            label={t(
                              "原路退款金额（人民币）",
                              "원결제 환불 금액 (위안)",
                            )}
                          >
                            <input
                              name="amount"
                              type="number"
                              min="1"
                              max={b.total - b.refund}
                              required
                            />
                          </Field>
                          <Field label={t("退款原因", "환불 사유")}>
                            <textarea name="reason" required maxLength="200" />
                          </Field>
                          <label className="check-line">
                            <input type="checkbox" name="cancel" />
                            同时取消服务预约
                          </label>
                          <p className="small">
                            提交后会向支付机构发起实际退款，请核对金额。
                          </p>
                          <Button
                            danger
                            disabled={busy || b.onlinePayment.refundPending}
                          >
                            确认发起退款
                          </Button>
                        </form>
                      </details>
                    )}
                </div>
              )}
              {b.status === "awaiting_payment" &&
                session.manualPayments &&
                !b.onlinePayment && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      act("confirm-payment", formData(e));
                    }}
                  >
                    <Field label={t("实际收款参考号", "실제 입금 참조번호")}>
                      <input name="reference" required />
                    </Field>
                    <Button disabled={busy}>
                      {t("核实到账并确认预约", "입금 확인 후 예약 확정")}
                    </Button>
                  </form>
                )}
              {!b.onlinePayment &&
                ["paid", "partially_refunded"].includes(b.payment_status) &&
                b.settlement_status !== "paid" && (
                  <details className="action-detail">
                    <summary>{t("登记实际退款", "실제 환불 등록")}</summary>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const d = formData(e);
                        d.cancel = d.cancel === "on";
                        act("refund", d);
                      }}
                    >
                      <Field
                        label={t("退款金额（人民币）", "환불 금액 (위안)")}
                      >
                        <input
                          name="amount"
                          type="number"
                          min="1"
                          max={b.total - b.refund}
                          required
                        />
                      </Field>
                      <Field label={t("实际退款参考号", "실제 환불 참조번호")}>
                        <input name="reference" required />
                      </Field>
                      <Field label={t("原因", "사유")}>
                        <textarea name="reason" required />
                      </Field>
                      <label className="check-line">
                        <input type="checkbox" name="cancel" />{" "}
                        同时关闭订单并释放档期
                      </label>
                      <Button disabled={busy}>
                        {t("登记退款", "환불 등록")}
                      </Button>
                    </form>
                  </details>
                )}
              {["completed", "cancelled"].includes(b.status) &&
                b.payment_status !== "unpaid" &&
                b.settlement_status !== "paid" && (
                  <details className="action-detail">
                    <summary>
                      {t("登记随行翻译结算", "통역사 정산 등록")}
                    </summary>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        act("settle", formData(e));
                      }}
                    >
                      <p>
                        应结算 {money(net)}。售后未解决或未过等待期时无法结算。
                      </p>
                      <Field label={t("实际打款参考号", "실제 송금 참조번호")}>
                        <input name="reference" required />
                      </Field>
                      <Button disabled={busy}>
                        {t("登记已结算", "정산 완료 등록")}
                      </Button>
                    </form>
                  </details>
                )}
            </div>
          )}
          {operator && ["requested", "confirmed"].includes(b.status) && (
            <div className="panel">
              <h3>{t("提出改期方案", "일정 변경 제안")}</h3>
              <p className="small muted">
                时长及价格保持不变。双方同意后重新检查档期并生效。
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  act("propose-change", formData(e));
                }}
              >
                <Field label={t("新日期", "새 날짜")}>
                  <input
                    type="date"
                    lang={inputLang()}
                    name="date"
                    min={day(0)}
                    required
                  />
                </Field>
                <Field label={t("开始时间", "시작 시간")}>
                  <input type="time" lang={inputLang()} name="time" required />
                </Field>
                <Field label={t("集合地点", "만날 장소")}>
                  <input name="meeting" />
                </Field>
                <Field label={t("改期原因", "변경 사유")}>
                  <textarea name="reason" required />
                </Field>
                <Button disabled={busy}>
                  {t("发送给双方确认", "양측에 확인 요청")}
                </Button>
              </form>
            </div>
          )}
          {!!b.ledger.length && (
            <div className="panel">
              <h3>{t("收付款记录", "입출금 기록")}</h3>
              {b.ledger.map((l, i) => (
                <div className="section-block" key={i}>
                  <b>
                    {
                      {
                        payment: t("收款", "입금"),
                        refund: t("退款", "환불"),
                        settlement: t("结算", "정산"),
                      }[l.kind]
                    }{" "}
                    · {money(l.amount)}
                  </b>
                  <p className="small break">{l.reference}</p>
                  <small className="muted">{kst(l.created)}</small>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
function ChatAudit({ conversationId, t }) {
  const [reason, setReason] = useState(""),
    [data, setData] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <details className="panel">
      <summary>{t("售后沟通记录调阅", "분쟁 대화 열람")}</summary>
      <p>
        {t(
          "仅用于处理本订单待处理售后。调阅原因及操作人会写入审计日志。",
          "이 예약의 미처리 분쟁을 다룰 때에만 사용합니다. 열람 사유와 담당자는 감사 로그에 기록됩니다.",
        )}
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            setData(
              await api(
                `/admin/conversations/${conversationId}/audit`,
                "POST",
                { reason },
              ),
            );
          } catch (e) {
            setError(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field label={t("调阅原因", "열람 사유")}>
          <textarea
            required
            minLength="5"
            maxLength="500"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
        <Button disabled={busy}>
          {t("记录原因并调阅", "사유 기록 후 열람")}
        </Button>
      </form>
      {error && <p className="notice error">{error}</p>}
      {data && (
        <div className="message-list">
          <p className="small muted">
            最多显示最近 {data.limit} 条记录，仅供查看。
          </p>
          {data.messages.map((m) => (
            <div className="message" key={m.id}>
              <small>
                {m.senderName} · {kst(m.created)}
              </small>
              <p>{m.body}</p>
            </div>
          ))}
        </div>
      )}
    </details>
  );
}
function PaymentReturn({ navigate, failed, refresh, t }) {
  const [state, setState] = useState({ busy: false, error: "", result: null });
  const params = new URLSearchParams(location.search);
  async function confirm() {
    setState({ busy: true, error: "", result: null });
    try {
      const result = await api("/payments/toss/confirm", "POST", {
        orderId: params.get("orderId"),
        paymentKey: params.get("paymentKey"),
        amount: params.get("amount"),
      });
      setState({ busy: false, error: "", result });
      refresh();
      if (result.ok) navigate("/orders/" + result.bookingId);
    } catch (e) {
      setState({ busy: false, error: e.message, result: null });
    }
  }
  return (
    <section className="page">
      <div className="panel">
        <span className="eyebrow">PAYMENT STATUS</span>
        <h1>
          {failed
            ? t("付款未完成", "결제가 완료되지 않았습니다")
            : t("核对并完成支付", "결제 확인 및 완료")}
        </h1>
        <p>
          {failed
            ? t(
                "支付已取消或暂时未完成，请回到订单检查状态后重试。",
                "결제가 취소되었거나 아직 완료되지 않았습니다. 예약으로 돌아가 상태를 확인한 뒤 다시 시도해 주세요.",
              )
            : t(
                "请确认完成支付。服务器将核对金额、预约有效期和支付机构结果；此页面本身不代表付款成功。",
                "결제를 확인해 주세요. 서버가 금액, 예약 유효 기간, 결제사 결과를 대조합니다. 이 화면 자체는 결제 성공을 뜻하지 않습니다.",
              )}
        </p>
        {state.error && <p className="notice error">{state.error}</p>}
        {state.result?.pending && (
          <p className="notice">
            {t(
              "结果仍在核对，请稍后查看订单。",
              "결과를 확인하는 중입니다. 잠시 후 예약에서 확인해 주세요.",
            )}
          </p>
        )}
        <div className="actions">
          {!failed && (
            <Button disabled={state.busy} onClick={confirm}>
              {state.busy
                ? t("正在确认…", "확인하는 중…")
                : t("确认完成支付", "결제 확인")}
            </Button>
          )}
          <Button secondary onClick={() => navigate("/orders")}>
            查看我的订单
          </Button>
        </div>
      </div>
    </section>
  );
}
function GuideWorkspace(ctx) {
  const { t, labels, revision, refresh, message, navigate } = ctx,
    [tab, setTab] = useState("profile"),
    { data: profile, loading, error } = useLoad("/guide/profile", revision),
    { data: bookings } = useLoad("/bookings", revision);
  const [busy, setBusy] = useState(false),
    [failure, setFailure] = useState("");
  // Both timing buttons sit with the interpreter, so the whole record depends on them
  // remembering to press the first one. An order whose start time has passed and is
  // still only 'confirmed' is one nobody has started — say so, at the top, with the
  // way to fix it one click away.
  const notStarted = (Array.isArray(bookings) ? bookings : []).filter(
    (b) => b.status === "confirmed" && b.start <= Date.now(),
  );
  const running = (Array.isArray(bookings) ? bookings : []).filter(
    (b) => b.status === "in_service",
  );
  async function save(path, data, method = "POST") {
    setBusy(true);
    setFailure("");
    try {
      await api(path, method, data);
      refresh();
      message(t("已保存", "저장했습니다"));
      return true;
    } catch (e) {
      setFailure(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="page">
      <div className="section-top">
        <div>
          <span className="eyebrow">MATE WORKSPACE</span>
          <h1>{t("你的随行翻译工作台", "메이트 관리")}</h1>
          <p>
            {t(
              "管理资料、开放档期，并安排每一次同行。",
              "프로필, 가능 시간, 예약을 관리하세요.",
            )}
          </p>
        </div>
        {profile && (
          <div className="actions">
            <Badge status={profile.status} t={t} />
            <Button
              secondary
              disabled={busy}
              onClick={() => save("/guide/pause", { paused: !profile.paused })}
            >
              {profile.paused
                ? t("恢复接单", "예약 재개")
                : t("暂停接单", "예약 일시 중지")}
            </Button>
          </div>
        )}
      </div>
      {notStarted.map((b) => (
        <div className="notice error review-state" key={b.id}>
          <b>
            {t(
              "有一单已到预约时间，还没有点「确认服务开始」",
              "예약 시각이 지났는데 「서비스 시작 확인」을 누르지 않은 예약이 있습니다",
            )}
          </b>
          <span>
            {kst(b.start)} · {b.guestName} ·{" "}
            {t(
              "服务时长按你点击的时刻计算，忘记点会影响超时费用的认定。",
              "서비스 시간은 누른 시각부터 계산되며, 누르지 않으면 초과 요금 산정에 영향이 있습니다.",
            )}
          </span>
          <span>
            <button
              className="text-button"
              onClick={() => navigate("/orders/" + b.id)}
            >
              {t("去确认开始 →", "시작 확인하러 가기 →")}
            </button>
          </span>
        </div>
      ))}
      {running.map((b) => (
        <div className="notice review-state ok" key={b.id}>
          <b>{t("服务进行中", "서비스 진행 중")}</b>
          <span>
            {b.guestName} ·{" "}
            {t(
              "结束时请点「申请结束服务」，平台按这一刻记录实际时长。",
              "종료 시 「서비스 종료 신청」을 눌러 주세요. 그 시각으로 실제 소요 시간이 기록됩니다.",
            )}
            <button
              className="text-button"
              onClick={() => navigate("/orders/" + b.id)}
            >
              {t("打开订单 →", "예약 열기 →")}
            </button>
          </span>
        </div>
      ))}
      {/* Registering is not the same as being on the platform, and an interpreter
          waiting on review should be told so plainly rather than wondering why no
          booking ever arrives. */}
      {profile && profile.status !== "approved" && (
        <div className="notice error review-state">
          <b>
            {profile.status === "pending"
              ? t("资料审核中", "프로필 심사 중")
              : profile.status === "needs_changes"
                ? t("资料需要补充", "프로필 보완 필요")
                : profile.status === "suspended"
                  ? t("资料已下架", "노출 중단됨")
                  : t("申请未通过", "신청이 승인되지 않았습니다")}
          </b>
          <span>
            {t(
              "在平台审核通过之前，客户搜索和译员列表里都不会出现你，也不会收到预约。",
              "심사가 완료되기 전에는 고객 검색과 통역사 목록에 노출되지 않으며 예약도 받을 수 없습니다.",
            )}
          </span>
          {profile.reviewNote && (
            <span>
              {t("审核意见：", "심사 의견: ")}
              {profile.reviewNote}
            </span>
          )}
        </div>
      )}
      {profile?.status === "approved" && (
        <div className="notice review-state ok">
          <b>
            {t("已上架", "노출 중")}
            {profile.level
              ? ` · ${profile.level} ${t(LEVELS[profile.level]?.zh || "", LEVELS[profile.level]?.ko || "")}`
              : ""}
          </b>
          <span>
            {t(
              `客户看到的时薪为 ${money(profile.rate)}/小时，由平台按等级核定；你填写的期望时薪为 ${money(profile.askingRate || 0)}/小时。`,
              `고객에게 표시되는 시급은 ${money(profile.rate)}/시간이며 플랫폼이 등급에 따라 정합니다. 신청하신 희망 시급은 ${money(profile.askingRate || 0)}/시간입니다.`,
            )}
          </span>
        </div>
      )}
      <p className="workspace-rules">
        <a href="/interpreter-rules" target="_blank" rel="noopener noreferrer">
          {t("《译员服务准则》", "「통역사 서비스 수칙」")}
        </a>
        {t(
          " —— 服务十条、红线、现场报备、等级与晋升门槛。",
          " — 서비스 10원칙, 레드라인, 현장 보고, 등급과 승급 기준.",
        )}
      </p>
      <div className="tabs">
        {[
          ["profile", "个人资料", "프로필"],
          ["availability", "档期管理", "가능 시간"],
          ["orders", "预约处理", "예약"],
          ["record", "工作记录", "업무 기록"],
          ["income", "收入明细", "수입"],
        ].map(([k, z, h]) => (
          <button
            className={tab === k ? "active" : ""}
            key={k}
            onClick={() => setTab(k)}
          >
            {t(z, h)}
          </button>
        ))}
      </div>
      {failure && <div className="notice error">{failure}</div>}
      <State loading={loading && !profile} error={error}>
        {tab === "profile" ? (
          <>
            <div className="notice">
              {profile?.reviewNote ||
                t(
                  "资料提交后由平台审核。修改公开资料需重新审核；已有订单仍可处理。",
                  "제출 후 심사합니다. 프로필 수정 시 재심사하며 기존 예약은 유지됩니다.",
                )}
            </div>
            <ProfileForm
              key={profile?.id + ":" + revision}
              profile={profile}
              {...ctx}
              onSubmit={(d) => save("/guide/profile", d)}
              busy={busy}
            />
          </>
        ) : tab === "availability" ? (
          profile ? (
            <Availability {...ctx} save={save} busy={busy} />
          ) : (
            <div className="empty">
              {t("请先提交个人资料。", "먼저 프로필을 제출해 주세요.")}
            </div>
          )
        ) : tab === "orders" ? (
          <Orders {...ctx} />
        ) : tab === "record" ? (
          <WorkRecord {...ctx} />
        ) : (
          <Income {...ctx} />
        )}
      </State>
    </section>
  );
}
function ProfileForm({ profile: p, t, labels, onSubmit, busy }) {
  const [ps, setPs] = useState(p?.purposes || ["shopping"]);
  return (
    <form
      className="panel form-wide"
      onSubmit={(e) => {
        e.preventDefault();
        const form = Object.fromEntries(new FormData(e.currentTarget));
        onSubmit({
          ...form,
          purposes: ps,
          pledge: true,
          // An unchecked checkbox is simply absent from FormData.
          offersOnline: form.offersOnline === "on",
        });
      }}
    >
      <div className="form-grid">
        <Field label={t("服务城市", "서비스 도시")}>
          <select name="city" defaultValue={p?.city || "seoul"}>
            {cityGroups.map(([label, keys]) => (
              <optgroup key={label[0]} label={t(...label)}>
                {keys.map((k) => (
                  <option key={k} value={k}>
                    {labels(cities)[k]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field label={t("可用语言", "사용 언어")}>
          <input
            name="languages"
            defaultValue={p?.languages || "한국어, 中文"}
            required
            maxLength="100"
          />
        </Field>
        <Field label={t("中文水平", "중국어 수준")}>
          <select
            name="chineseLevel"
            defaultValue={p?.chineseLevel || "fluent"}
          >
            {Object.entries(labels(levels)).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("服务风格", "서비스 스타일")}>
          <select name="style" defaultValue={p?.style || "friendly"}>
            {Object.entries(labels(styles)).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={t("期望时薪（人民币，按团）", "희망 시급 (그룹 기준, 위안)")}
        >
          <input
            name="rate"
            type="number"
            min="50"
            max="5000"
            defaultValue={p?.askingRate || p?.rate || 300}
            required
          />
          <small className="field-note">
            {t(
              "这是你的期望价。实际对客价由平台在审核时按等级核定，核定后会在工作台显示。",
              "희망 가격입니다. 고객에게 적용되는 실제 가격은 심사 시 플랫폼이 등급에 따라 정하며, 확정되면 관리 화면에 표시됩니다.",
            )}
          </small>
        </Field>
        <Field label={t("最多接待人数（含儿童）", "최대 인원 (어린이 포함)")}>
          <input
            name="capacity"
            type="number"
            min="1"
            max="12"
            defaultValue={p?.capacity || 4}
            required
          />
        </Field>
      </div>
      <label className="checkline">
        <input
          type="checkbox"
          name="offersOnline"
          defaultChecked={p ? p.offersOnline !== false : true}
        />
        <span>
          <b>{t("同时接受线上语音通话订单", "온라인 음성 통화 예약도 수락")}</b>
          <small>
            {t(
              "线上语音按线下价格的一半计费，最低 10 分钟起；不勾选则只接线下订单。",
              "온라인 음성은 오프라인 요금의 절반, 최소 10분부터입니다. 선택하지 않으면 오프라인 예약만 받습니다.",
            )}
          </small>
        </span>
      </label>
      <p className="label">{t("可承接的服务场景", "가능 서비스 상황")}</p>
      <PurposePicker value={ps} onChange={setPs} t={t} />
      <Field label={t("自我介绍及具体服务范围", "소개 및 구체적 서비스 범위")}>
        <textarea
          name="bio"
          defaultValue={p?.bio || ""}
          required
          maxLength="2000"
        />
      </Field>
      <Field
        label={t(
          "头像图片网址（HTTPS，可选）",
          "프로필 이미지 URL (HTTPS, 선택)",
        )}
      >
        <input
          name="image"
          type="url"
          defaultValue={p?.image || ""}
          placeholder="https://…"
        />
      </Field>
      <p className="small muted">
        {t(
          "平台通过线下面试核验身份及服务能力，请勿在公开介绍中填写身份证号或银行信息。",
          "신원과 서비스 능력은 면접으로 확인합니다. 공개 소개에 신분증·계좌 정보를 입력하지 마세요.",
        )}
      </p>
      <div className="pledge">
        <b>{t("随行翻译服务守则", "통역 서비스 수칙")}</b>
        <ul>
          <li>
            {t(
              "我只在现场提供语言翻译，不提供旅游景点的导览与讲解。",
              "저는 현장에서 통역만 제공하며, 관광지 안내·해설은 하지 않습니다.",
            )}
          </li>
          <li>
            {t(
              "我不为客人策划行程，也不代订机票、车票、酒店或包车。",
              "고객의 여행 일정을 계획하거나 항공권·승차권·숙박·차량을 대리 예약하지 않습니다.",
            )}
          </li>
          <li>
            {t(
              "我不向客人推荐医疗或医美机构，不从任何机构收取介绍费，也不在服务中推销商品或索要小费。",
              "의료·미용 기관을 추천하지 않고, 어떤 기관으로부터도 소개비를 받지 않으며, 서비스 중 상품 판매나 팁 요구를 하지 않습니다.",
            )}
          </li>
          <li>
            {t(
              "我不绕过平台私下接单，也不替客人签署任何文件。",
              "플랫폼을 거치지 않고 개인적으로 일을 받지 않으며, 고객을 대신해 어떤 문서에도 서명하지 않습니다.",
            )}
          </li>
        </ul>
        <p className="pledge-more">
          {t(
            "以上是最容易无意触犯的几条。完整的服务十条、红线、现场报备、等级与晋升规则见",
            "위 항목은 본의 아니게 어기기 쉬운 것들입니다. 서비스 10원칙, 레드라인, 현장 보고, 등급과 승급 규정 전문은",
          )}{" "}
          <a
            href="/interpreter-rules"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("《译员服务准则》", "「통역사 서비스 수칙」")}
          </a>
          {t("。", "에서 확인할 수 있습니다.")}
        </p>
        <label>
          <input type="checkbox" required />
          <span>
            {t(
              "我已阅读《译员服务准则》全文，承诺遵守，并理解违反红线将被终止合作。",
              "「통역사 서비스 수칙」 전문을 읽었고 이를 준수할 것을 약속하며, 레드라인을 위반하면 협력이 종료된다는 점을 이해합니다.",
            )}
          </span>
        </label>
      </div>
      <Button type="submit" disabled={busy || !ps.length}>
        {t("提交资料审核", "심사 신청")}
      </Button>
    </form>
  );
}
function Availability({ t, revision, save, busy }) {
  const { data, loading, error } = useLoad("/guide/availability", revision),
    [mode, setMode] = useState("weekly");
  const weekdays = [
    t("周日", "일"),
    t("周一", "월"),
    t("周二", "화"),
    t("周三", "수"),
    t("周四", "목"),
    t("周五", "금"),
    t("周六", "토"),
  ];
  return (
    <div className="detail-layout">
      <div className="panel">
        <h3>{t("我的开放与关闭时段", "가능 시간 및 휴무")}</h3>
        <p className="muted">
          {t(
            "单日开放时段会替代当天的每周规则；关闭时段优先。已有订单不会被日历修改取消。",
            "특정일 설정은 주간 규칙을 대체하며 차단 시간이 우선합니다. 기존 예약은 유지됩니다.",
          )}
        </p>
        <State loading={loading} error={error} empty={data?.length === 0}>
          {data?.map((r) => (
            <div className="slot-row" key={r.id}>
              <div>
                <b>{r.date || weekdays[r.weekday]}</b>
                <span>
                  {hm(r.start)} — {hm(r.end)}
                </span>
              </div>
              <span className={r.blocked ? "muted" : "available"}>
                {r.blocked ? t("关闭", "차단") : t("开放", "가능")}
              </span>
              <button
                className="icon-btn"
                aria-label={t("删除时段", "시간 삭제")}
                disabled={busy}
                onClick={() =>
                  save("/guide/availability/" + r.id, {}, "DELETE")
                }
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </State>
      </div>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          const d = Object.fromEntries(new FormData(e.currentTarget));
          save("/guide/availability", {
            ...d,
            date: mode === "weekly" ? null : d.date,
            blocked: mode === "blocked",
            start: mins(d.start),
            end: mins(d.end),
          });
        }}
      >
        <h3>{t("添加时段", "시간 추가")}</h3>
        <Field label={t("规则类型", "설정 유형")}>
          <Select
            value={mode}
            onChange={setMode}
            options={{
              weekly: t("每周固定时间", "매주 반복"),
              date: t("指定日期开放", "특정 날짜 가능"),
              blocked: t("指定日期关闭", "특정 날짜 차단"),
            }}
          />
        </Field>
        {mode === "weekly" ? (
          <Field label={t("星期", "요일")}>
            <select name="weekday">
              {weekdays.map((d, i) => (
                <option value={i} key={i}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <Field label={t("日期", "날짜")}>
            <input
              name="date"
              type="date"
              lang={inputLang()}
              min={day(0)}
              required
            />
          </Field>
        )}
        <div className="form-grid">
          <Field label={t("开始", "시작")}>
            <input
              name="start"
              type="time"
              lang={inputLang()}
              defaultValue="09:00"
              required
            />
          </Field>
          <Field label={t("结束", "종료")}>
            <input
              name="end"
              type="time"
              lang={inputLang()}
              defaultValue="18:00"
              required
            />
          </Field>
        </div>
        <Button disabled={busy}>
          保存时段 <Plus size={17} />
        </Button>
      </form>
    </div>
  );
}
// 工作记录. 预约处理 answers "what needs me now"; this answers the two questions an
// interpreter actually asks about their own work — what is coming, and what have I
// done — and the second one has to leave the screen: a tax office, a landlord or an
// employer wants it on paper. Printing is done with the browser's own print, so the
// same view is what comes out, and "save as PDF" is already in that dialog.
const RECORD_RANGES = {
  all: ["全部", "전체"],
  year: ["今年", "올해"],
  month: ["本月", "이번 달"],
  custom: ["自定义", "직접 지정"],
};
function WorkRecord(ctx) {
  const { t, labels, revision, navigate, user } = ctx;
  const { data, loading, error } = useLoad("/bookings", revision);
  const { data: profile } = useLoad("/guide/profile", revision);
  const [range, setRange] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const all = Array.isArray(data) ? data : [];
  // Anything still ahead of its conclusion, soonest first: this is a schedule, so it
  // reads forwards, unlike every other list in the product.
  const upcoming = all
    .filter((b) =>
      [
        "requested",
        "awaiting_payment",
        "confirmed",
        "in_service",
        "completion_pending",
      ].includes(b.status),
    )
    .sort((a, b) => a.start - b.start);

  const bounds = useMemo(() => {
    const now = new Date(Date.now() + 32400000);
    if (range === "year")
      return [
        Date.parse(`${now.getUTCFullYear()}-01-01T00:00:00+09:00`),
        Infinity,
      ];
    if (range === "month")
      return [
        Date.parse(
          `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-01T00:00:00+09:00`,
        ),
        Infinity,
      ];
    if (range === "custom")
      return [
        from ? Date.parse(`${from}T00:00:00+09:00`) : -Infinity,
        to ? Date.parse(`${to}T23:59:59+09:00`) : Infinity,
      ];
    return [-Infinity, Infinity];
  }, [range, from, to]);

  const done = all
    .filter((b) => b.status === "completed")
    .filter((b) => b.start >= bounds[0] && b.start <= bounds[1])
    .sort((a, b) => b.start - a.start);

  const minutesOf = (b) =>
    b.actual_minutes || b.minutes || Math.round((b.end - b.start) / 60000);
  const totals = done.reduce(
    (acc, b) => ({
      minutes: acc.minutes + minutesOf(b),
      fee: acc.fee + (Number(b.total) || 0),
      commission: acc.commission + ((Number(b.total) || 0) - guideEarning(b)),
      earned: acc.earned + guideEarning(b),
    }),
    { minutes: 0, fee: 0, commission: 0, earned: 0 },
  );
  const periodText =
    range === "custom" && (from || to)
      ? `${from || "—"} ~ ${to || "—"}`
      : t(...RECORD_RANGES[range]);

  return (
    <>
      <section className="record-block no-print">
        <h3>
          <CalendarDays size={17} />
          {t("即将进行", "예정된 일정")}
          <span className="count">{upcoming.length}</span>
        </h3>
        {upcoming.length ? (
          <div className="table-wrap panel">
            <table>
              <thead>
                <tr>
                  <th>{t("日期", "날짜")}</th>
                  <th>{t("时间", "시간")}</th>
                  <th>{t("时长", "소요")}</th>
                  <th>{t("城市", "도시")}</th>
                  <th>{t("场景", "상황")}</th>
                  <th>{t("客户", "고객")}</th>
                  <th>{t("状态", "상태")}</th>
                  <th>{t("预计实收", "예상 수령액")}</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.map((b) => (
                  <tr key={b.id}>
                    <td>{kstDate(b.start)}</td>
                    <td>{hm2(b.start)}</td>
                    <td>
                      {duration(
                        b.minutes || Math.round((b.end - b.start) / 60000),
                        t,
                      )}
                    </td>
                    <td>{labels(cities)[b.city] || b.city}</td>
                    <td>
                      {b.purposes.map((x) => labels(purposes)[x]).join(" / ")}
                    </td>
                    <td>{maskName(b.guestName)}</td>
                    <td>
                      <Badge status={b.status} t={t} />
                    </td>
                    <td>{money(guideEarning(b))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">
            {t(
              "目前没有已确认或待处理的预约。",
              "확정되었거나 처리 대기 중인 예약이 없습니다.",
            )}
          </p>
        )}
        <p className="muted small">
          {t(
            "「预计实收」按当前订单金额估算，服务结束后如有超时或退款会重新结算。",
            "「예상 수령액」은 현재 주문 금액 기준이며, 초과 시간이나 환불이 있으면 종료 후 다시 정산됩니다.",
          )}
        </p>
      </section>

      <section className="record-block no-print record-controls">
        <h3>
          <ClipboardList size={17} />
          {t("过去工作记录", "지난 업무 기록")}
        </h3>
        <div className="form-grid three">
          <Field label={t("统计期间", "집계 기간")}>
            <Select
              value={range}
              onChange={setRange}
              options={Object.fromEntries(
                Object.entries(RECORD_RANGES).map(([k, v]) => [k, t(...v)]),
              )}
            />
          </Field>
          {range === "custom" && (
            <>
              <Field label={t("从", "시작일")}>
                <input
                  type="date"
                  lang={inputLang()}
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
              </Field>
              <Field label={t("到", "종료일")}>
                <input
                  type="date"
                  lang={inputLang()}
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
              </Field>
            </>
          )}
        </div>
        <Button onClick={() => window.print()} disabled={!done.length}>
          <Printer size={17} />
          {t("打印 / 另存为 PDF", "인쇄 / PDF로 저장")}
        </Button>
        <p className="muted small">
          {t(
            "打印时只会输出下面这份记录，页面的导航和按钮不会出现。在打印窗口里选「另存为 PDF」即可得到电子版。",
            "인쇄하면 아래 기록만 출력되며 메뉴와 버튼은 나오지 않습니다. 인쇄 창에서 「PDF로 저장」을 선택하면 전자 문서로 받을 수 있습니다.",
          )}
        </p>
      </section>

      <State loading={loading} error={error}>
        <div className="print-area">
          <div className="record-head">
            <div>
              <h2>{t("服务工作记录", "서비스 업무 기록")}</h2>
              <p>
                {t("译员", "통역사")}：{user?.name}
                {profile?.level
                  ? ` · ${profile.level} ${t(
                      LEVELS[profile.level]?.zh || "",
                      LEVELS[profile.level]?.ko || "",
                    )}`
                  : ""}
              </p>
              <p>
                {t("统计期间", "집계 기간")}：{periodText}
              </p>
              <p>
                {t("生成时间", "생성 일시")}：{kstDate(Date.now())}{" "}
                {hm2(Date.now())}
                {t("（韩国时间）", " (한국 시간)")}
              </p>
            </div>
            <b className="record-brand">KiloMate</b>
          </div>

          <div className="record-summary">
            <div>
              <small>{t("完成单数", "완료 건수")}</small>
              <strong>{done.length}</strong>
            </div>
            <div>
              <small>{t("累计服务时长", "누적 소요 시간")}</small>
              <strong>{duration(totals.minutes, t)}</strong>
            </div>
            <div>
              <small>{t("服务费合计", "서비스 금액 합계")}</small>
              <strong>{money(totals.fee)}</strong>
            </div>
            <div>
              <small>{t("平台佣金", "플랫폼 수수료")}</small>
              <strong>{money(totals.commission)}</strong>
            </div>
            <div>
              <small>{t("实收合计", "수령액 합계")}</small>
              <strong>{money(totals.earned)}</strong>
            </div>
          </div>

          {done.length ? (
            <div className="table-wrap">
              <table className="record-table">
                <thead>
                  <tr>
                    <th>{t("日期", "날짜")}</th>
                    <th>{t("时间", "시간")}</th>
                    <th>{t("时长", "소요")}</th>
                    <th>{t("方式", "방식")}</th>
                    <th>{t("城市", "도시")}</th>
                    <th>{t("场景", "상황")}</th>
                    <th>{t("客户", "고객")}</th>
                    <th>{t("订单号", "예약 번호")}</th>
                    <th>{t("服务费", "서비스 금액")}</th>
                    <th>{t("实收", "수령액")}</th>
                  </tr>
                </thead>
                <tbody>
                  {done.map((b) => {
                    const actual = minutesOf(b);
                    return (
                      <tr key={b.id}>
                        <td>{kstDate(b.start)}</td>
                        <td>{hm2(b.start)}</td>
                        <td className="record-duration">
                          {duration(actual, t)}
                          {b.overtime_minutes > 0 && (
                            <small>
                              {t(
                                `含超时 ${duration(b.overtime_minutes, t)}`,
                                `초과 ${duration(b.overtime_minutes, t)} 포함`,
                              )}
                            </small>
                          )}
                        </td>
                        <td>
                          {b.mode === "online"
                            ? t("线上", "온라인")
                            : t("线下", "오프라인")}
                        </td>
                        <td>{labels(cities)[b.city] || b.city}</td>
                        <td>
                          {b.purposes
                            .map((x) => labels(purposes)[x])
                            .join(" / ")}
                        </td>
                        <td>{maskName(b.guestName)}</td>
                        <td className="record-id">{b.id.slice(0, 8)}</td>
                        <td>{money(b.total)}</td>
                        <td>{money(guideEarning(b))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">
              {t(
                "该期间没有已完成的服务。",
                "해당 기간에 완료된 서비스가 없습니다.",
              )}
            </p>
          )}

          <p className="record-foot">
            {t(
              "本记录由 KiloMate 平台根据订单数据自动生成。客户姓名已部分隐去以保护其隐私；如需核对完整订单信息，请联系平台。",
              "본 기록은 KiloMate 플랫폼이 예약 데이터를 바탕으로 자동 생성했습니다. 고객의 성명은 개인정보 보호를 위해 일부 가렸으며, 전체 예약 정보 확인이 필요하면 플랫폼에 문의해 주세요.",
            )}
          </p>
        </div>
      </State>
    </>
  );
}
function Income(ctx) {
  const { revision, t } = ctx,
    { data, loading, error } = useLoad("/bookings", revision);
  const paid = data?.filter((b) => b.payment_status !== "unpaid") || [],
    amount = (b) =>
      Math.max(
        0,
        b.total -
          b.refund -
          Math.round((b.commission * (b.total - b.refund)) / b.total),
      );
  return (
    <State loading={loading} error={error}>
      <div className="metrics">
        <Metric
          label={t("已登记结算", "정산 등록됨")}
          value={money(
            paid
              .filter((b) => b.settlement_status === "paid")
              .reduce((a, b) => a + amount(b), 0),
          )}
        />
        <Metric
          label={t("待结算", "정산 대기")}
          value={money(
            paid
              .filter((b) => b.settlement_status === "pending")
              .reduce((a, b) => a + amount(b), 0),
          )}
        />
        <Metric label={t("已付款订单", "결제 완료 예약")} value={paid.length} />
      </div>
      <div className="table-wrap panel">
        <table>
          <thead>
            <tr>
              <th>{t("订单", "예약")}</th>
              <th>{t("服务费", "서비스 금액")}</th>
              <th>{t("原佣金", "원 수수료")}</th>
              <th>{t("退款", "환불")}</th>
              <th>{t("调整后应收", "조정 후 수령액")}</th>
              <th>{t("结算状态", "정산 상태")}</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((b) => (
              <tr key={b.id}>
                <td>
                  <button
                    className="text-button"
                    onClick={() => ctx.navigate("/orders/" + b.id)}
                  >
                    {b.id.slice(0, 8)}
                  </button>
                </td>
                <td>{money(b.total)}</td>
                <td>{money(b.commission)}</td>
                <td>{money(b.refund)}</td>
                <td>{money(amount(b))}</td>
                <td>{pick(settleLabels, b.settlement_status, t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </State>
  );
}
function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
function Admin(ctx) {
  const { user, revision, refresh, message, t } = ctx;
  const allowed =
    {
      admin: [
        "stats",
        "guides",
        "orders",
        "cases",
        "reviews",
        "pricing",
        "settings",
        "users",
        "audit",
      ],
      support: ["stats", "guides", "orders", "cases", "reviews"],
      finance: ["stats", "orders", "cases"],
      reviewer: ["guides"],
    }[user.role] || [];
  const [tab, setTab] = useState(allowed[0]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const names = {
    stats: t("运营概览", "운영 개요"),
    guides: t("随行翻译与档期", "통역사 및 일정"),
    orders: t("订单与财务", "예약 및 재무"),
    cases: t("售后处理", "분쟁 처리"),
    reviews: t("评价审核", "후기 심사"),
    pricing: t("价格与加成", "요금 및 할증"),
    settings: t("内容与规则", "문구 및 규칙"),
    users: t("人员权限", "담당자 권한"),
    audit: t("操作记录", "작업 기록"),
  };
  async function save(path, data) {
    setBusy(true);
    setError("");
    try {
      await api("/admin/" + path, "POST", data);
      refresh();
      if (path === "settings") await ctx.reloadSession();
      message(t("已保存", "저장했습니다"));
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="admin-layout">
      <aside className="sidebar">
        <span className="eyebrow">KILOMATE OPERATIONS</span>
        <h2>{t("运营工作台", "운영 콘솔")}</h2>
        <span className="role-label">
          {pick(roles, user.role, t)} · {user.name}
        </span>
        <nav>
          {allowed.map((k) => (
            <button
              key={k}
              className={tab === k ? "active" : ""}
              onClick={() => setTab(k)}
            >
              {names[k]}
              <ChevronRight size={16} />
            </button>
          ))}
        </nav>
        <p className="small muted">
          {t(
            "所有操作均依据账户权限在服务端校验。",
            "모든 작업은 계정 권한에 따라 서버에서 검증됩니다.",
          )}
        </p>
      </aside>
      <div className="admin-content">
        <div className="section-top">
          <div>
            <span className="eyebrow">PLATFORM MANAGEMENT</span>
            <h1>{names[tab]}</h1>
          </div>
          <Button secondary onClick={refresh}>
            刷新
          </Button>
        </div>
        {error && <div className="notice error">{error}</div>}
        {tab === "stats" ? (
          <AdminStats {...ctx} />
        ) : tab === "guides" ? (
          <AdminGuides {...ctx} save={save} busy={busy} />
        ) : tab === "orders" ? (
          <Orders {...ctx} />
        ) : tab === "cases" ? (
          <AdminCases {...ctx} save={save} busy={busy} />
        ) : tab === "reviews" ? (
          <AdminReviews {...ctx} save={save} busy={busy} />
        ) : tab === "pricing" ? (
          <AdminPricing {...ctx} save={save} busy={busy} />
        ) : tab === "settings" ? (
          <AdminSettings {...ctx} save={save} busy={busy} />
        ) : tab === "users" ? (
          <AdminUsers {...ctx} save={save} busy={busy} />
        ) : (
          <AdminAudit {...ctx} />
        )}
      </div>
    </section>
  );
}
function AdminStats({ revision, t }) {
  const { data: s, loading, error } = useLoad("/admin/stats", revision);
  return (
    <State loading={loading} error={error}>
      {s && (
        <>
          <div className="metrics">
            <Metric
              label={t("已审核 / 随行翻译总数", "심사 완료 / 전체 통역사")}
              value={`${s.approved} / ${s.guides}`}
            />
            <Metric label={t("累计搜索", "누적 검색")} value={s.searches} />
            <Metric label={t("预约申请", "예약 신청")} value={s.bookings} />
            <Metric label={t("已付款订单", "결제 완료 예약")} value={s.paid} />
            <Metric
              label={t("已完成订单", "완료된 예약")}
              value={s.completed}
            />
            <Metric
              label={t("收款扣除退款", "입금에서 환불을 뺀 금액")}
              value={money(s.revenue)}
            />
            <Metric
              label={t("累计登记退款", "누적 등록 환불")}
              value={money(s.refunded)}
            />
          </div>
          <div className="panel table-wrap">
            <h3>{t("各服务场景分布", "서비스 상황별 분포")}</h3>
            <p className="small muted">
              多选目的分别计数，合计可能大于订单总数。
            </p>
            <table>
              <thead>
                <tr>
                  <th>{t("目的", "상황")}</th>
                  <th>{t("搜索次数", "검색 수")}</th>
                  <th>{t("预约数量", "예약 수")}</th>
                </tr>
              </thead>
              <tbody>
                {s.purposes.map((p) => (
                  <tr key={p.purpose}>
                    <td>{purposes[p.purpose][0]}</td>
                    <td>{p.searches}</td>
                    <td>{p.bookings}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="panel">
            <h3>{t("城市分布", "도시별 분포")}</h3>
            {s.cities.map((c) => (
              <div className="summary-line" key={c.city}>
                <span>{cities[c.city][0]}</span>
                <b>{c.count}</b>
              </div>
            ))}
          </div>
        </>
      )}
    </State>
  );
}
function AdminGuides({ revision, save, busy, user, t }) {
  const { data, loading, error } = useLoad("/admin/guides", revision);
  const pending = (data || []).filter((g) => g.status === "pending");
  // An application that nobody notices is an interpreter who never gets on the
  // platform, so the queue is stated at the top and pending profiles sort first.
  const ordered = [...(data || [])].sort(
    (a, b) =>
      (a.status === "pending" ? 0 : 1) - (b.status === "pending" ? 0 : 1),
  );
  return (
    <State loading={loading} error={error} empty={data?.length === 0}>
      <div className={pending.length ? "review-queue waiting" : "review-queue"}>
        <b>
          {pending.length
            ? t(
                `${pending.length} 份资料等待审核`,
                `심사 대기 ${pending.length}건`,
              )
            : t("没有待审核的资料", "심사 대기 없음")}
        </b>
        <span>
          {t(
            "只有「批准上架」的译员才会出现在客户的搜索和译员列表里；注册本身不会让任何人上架。",
            "「승인」된 통역사만 고객 검색과 통역사 목록에 노출됩니다. 가입만으로는 노출되지 않습니다.",
          )}
        </span>
      </div>
      {ordered.map((g) => (
        <div className="panel" key={g.id}>
          <div className="row">
            <div className="person">
              <Avatar src={g.image} name={g.name} />
              <div>
                <h3>{g.name}</h3>
                <p>
                  {cities[g.city][0]} · {g.languages}
                  {g.level ? ` · ${g.level} ${LEVELS[g.level]?.zh || ""}` : ""}
                  {g.rate
                    ? ` · 现价 ${money(g.rate)}/小时`
                    : ` · ${t("尚未定价", "가격 미정")}`}
                  {g.askingRate ? ` · 申请 ${money(g.askingRate)}/小时` : ""}
                </p>
              </div>
            </div>
            <Badge status={g.status} t={t} />
          </div>
          <div className="tags">
            {g.purposes.map((p) => (
              <span key={p}>{purposes[p][0]}</span>
            ))}
            {g.paused && <span>{t("已暂停接单", "예약 수락 중지")}</span>}
          </div>
          <p>{g.bio}</p>
          <p className="small muted">
            接待上限 {g.capacity}人 · 中文 {levels[g.chineseLevel]?.[0]} ·{" "}
            {styles[g.style]?.[0]}
          </p>
          {g.reviewNote && (
            <div className="notice">上次审核意见：{g.reviewNote}</div>
          )}
          {["admin", "reviewer"].includes(user.role) && (
            <form
              className="inline-form"
              onSubmit={(e) => {
                e.preventDefault();
                save("guide", {
                  ...Object.fromEntries(new FormData(e.currentTarget)),
                  id: g.id,
                });
              }}
            >
              <Field label={t("处理结果", "처리 결과")}>
                <select name="status" defaultValue="approved">
                  <option value="approved">{t("批准上架", "승인")}</option>
                  <option value="needs_changes">
                    {t("退回补充资料", "보완 요청")}
                  </option>
                  <option value="rejected">{t("拒绝申请", "신청 거절")}</option>
                  <option value="suspended">{t("下架", "노출 중단")}</option>
                </select>
              </Field>
              <Field
                label={t(
                  "译员等级（批准上架必填）",
                  "통역사 등급 (승인 시 필수)",
                )}
              >
                <select name="level" defaultValue={g.level || ""}>
                  <option value="">{t("— 请选择 —", "— 선택 —")}</option>
                  {LEVEL_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {k} · {t(LEVELS[k].zh, LEVELS[k].ko)} ·{" "}
                      {money(LEVELS[k].rate)}
                      {t("/小时", "/시간")} · {t(...LEVELS[k].scope)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label={t(
                  "时薪（留空＝采用该等级的标准时薪）",
                  "시급 (비워 두면 해당 등급의 표준 시급)",
                )}
              >
                <input
                  name="rate"
                  type="number"
                  min="50"
                  max="5000"
                  placeholder={t("按等级标准时薪", "등급 표준 시급")}
                />
              </Field>
              <Field label={t("审核意见 / 原因", "심사 의견 / 사유")}>
                <input
                  name="reason"
                  required
                  placeholder={t(
                    "请记录实际核验情况",
                    "실제 확인 내용을 기록해 주세요",
                  )}
                />
              </Field>
              <Button disabled={busy}>
                {t("保存审核结果", "심사 결과 저장")}
              </Button>
            </form>
          )}
          <details className="action-detail">
            <summary>{t("查看和协助调整档期", "일정 확인 및 조정")}</summary>
            {g.availability.length ? (
              g.availability.map((a) => (
                <div className="slot-row" key={a.id}>
                  <span>
                    {a.date ||
                      [
                        t("周日", "일"),
                        t("周一", "월"),
                        t("周二", "화"),
                        t("周三", "수"),
                        t("周四", "목"),
                        t("周五", "금"),
                        t("周六", "토"),
                      ][a.weekday]}{" "}
                    {hm(a.start)}—{hm(a.end)}
                  </span>
                  <b>{a.blocked ? t("关闭", "차단") : t("开放", "가능")}</b>
                </div>
              ))
            ) : (
              <p>{t("尚未设置档期", "설정된 일정이 없습니다")}</p>
            )}
            {["admin", "support"].includes(user.role) && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  let d = Object.fromEntries(new FormData(e.currentTarget));
                  save("availability", {
                    ...d,
                    guideId: g.id,
                    start: mins(d.start),
                    end: mins(d.end),
                    blocked: d.blocked === "on",
                  });
                }}
              >
                <div className="form-grid three">
                  <Field label={t("日期", "날짜")}>
                    <input
                      name="date"
                      type="date"
                      lang={inputLang()}
                      required
                      min={day(0)}
                    />
                  </Field>
                  <Field label={t("开始", "시작")}>
                    <input name="start" type="time" required />
                  </Field>
                  <Field label={t("结束", "종료")}>
                    <input name="end" type="time" required />
                  </Field>
                </div>
                <Field
                  label={t(
                    "与随行翻译沟通后的调整原因",
                    "통역사와 협의한 조정 사유",
                  )}
                >
                  <input name="reason" required />
                </Field>
                <label className="check-line">
                  <input type="checkbox" name="blocked" />{" "}
                  关闭该时段（不选则开放）
                </label>
                <Button secondary disabled={busy}>
                  保存并通知随行翻译
                </Button>
              </form>
            )}
          </details>
        </div>
      ))}
    </State>
  );
}
function AdminCases({ revision, save, busy, navigate, t }) {
  const { data, loading, error } = useLoad("/admin/cases", revision);
  return (
    <State loading={loading} error={error} empty={data?.length === 0}>
      {data?.map((c) => (
        <div className="panel" key={c.id}>
          <div className="row">
            <h3>
              {{
                payment: t("付款核对", "결제 확인"),
                cancellation: t("取消申请", "취소 신청"),
                refund: t("退款申请", "환불 신청"),
                complaint: t("投诉", "불만"),
                review_appeal: t("评价申诉", "후기 이의"),
              }[c.kind] || c.kind}{" "}
              · {c.name}
            </h3>
            <Badge status={c.status} t={t} />
          </div>
          <p className="prose">{c.body}</p>
          {c.evidence && <p className="prose muted">证据：{c.evidence}</p>}
          <button
            className="text-button"
            onClick={() => navigate("/orders/" + c.booking_id)}
          >
            查看相关订单 →
          </button>
          {c.status === "open" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save("case", {
                  ...Object.fromEntries(new FormData(e.currentTarget)),
                  id: c.id,
                });
              }}
            >
              <Field
                label={t(
                  "处理结果（退款请先在订单中登记）",
                  "처리 결과 (환불은 예약에서 먼저 등록)",
                )}
              >
                <textarea name="resolution" required />
              </Field>
              <Button disabled={busy}>
                {t("记录结果并通知用户", "결과 기록 후 통지")}
              </Button>
            </form>
          ) : (
            <div className="notice">{c.resolution}</div>
          )}
        </div>
      ))}
    </State>
  );
}
function AdminReviews({ revision, save, busy }) {
  const { data, loading, error } = useLoad("/admin/reviews", revision);
  return (
    <State loading={loading} error={error} empty={data?.length === 0}>
      {data?.map((r) => (
        <div className="panel" key={r.id}>
          <h3>
            {r.name} · {"★".repeat(r.rating)}
          </h3>
          <p>{r.body}</p>
          <p className="small muted">
            {t("当前", "현재")}：
            {r.visible ? t("公开", "공개") : t("隐藏", "숨김")} ·{" "}
            {r.moderation_note}
          </p>
          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              save("review", {
                ...Object.fromEntries(new FormData(e.currentTarget)),
                id: r.id,
                visible: !r.visible,
              });
            }}
          >
            <Field label={t("审核原因", "심사 사유")}>
              <input name="reason" required />
            </Field>
            <Button secondary disabled={busy}>
              {r.visible
                ? t("隐藏违规评价", "위반 후기 숨기기")
                : t("恢复公开", "다시 공개")}
            </Button>
          </form>
        </div>
      ))}
    </State>
  );
}
// Prices get their own screen rather than a block inside the copy form: a typo in the
// hero title and a typo in an hourly rate should not save together, and this write is
// audited on its own.
function AdminPricing({ session, save, busy, t }) {
  const cfg = { ...PRICING_DEFAULTS, ...(session.pricing || {}) };
  const rates = session.levelRates || {};
  const [holidays, setHolidays] = useState((cfg.holidays || []).join("\n"));
  const hhmm = (m) =>
    `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        save("pricing", {
          levelRates: Object.fromEntries(
            LEVEL_KEYS.map((k) => [k, f["rate_" + k]]),
          ),
          pricing: {
            onlinePercent: f.onlinePercent,
            urgentHours: f.urgentHours,
            urgentPercent: f.urgentPercent,
            nightFromMinute:
              Number(String(f.nightFrom).slice(0, 2)) * 60 +
              Number(String(f.nightFrom).slice(3, 5)),
            nightPercent: f.nightPercent,
            weekendPercent: f.weekendPercent,
            minOnsiteMinutes: f.minOnsiteMinutes,
            minOnlineMinutes: f.minOnlineMinutes,
            overtimeGraceMinutes: f.overtimeGraceMinutes,
            holidays: holidays
              .split(/[\s,，]+/)
              .map((x) => x.trim())
              .filter(Boolean),
          },
        });
      }}
    >
      <h3>
        {t("各等级标准时薪（人民币 / 小时）", "등급별 표준 시급 (위안/시간)")}
      </h3>
      <p className="small muted">
        {t(
          "改动会同时应用到目前按该等级标准价计费的译员；在审核表单里被单独定价的译员保持原价。已下单的订单价格不变。",
          "변경하면 해당 등급의 표준 가격을 적용받는 통역사에게 함께 반영됩니다. 심사 화면에서 따로 가격을 정한 통역사는 그대로 유지되며, 이미 접수된 예약의 금액은 바뀌지 않습니다.",
        )}
      </p>
      <div className="form-grid three">
        {LEVEL_KEYS.map((k) => (
          <Field key={k} label={`${k} · ${t(LEVELS[k].zh, LEVELS[k].ko)}`}>
            <input
              name={"rate_" + k}
              type="number"
              min="10"
              max="5000"
              defaultValue={rates[k] ?? LEVELS[k].rate}
              required
            />
          </Field>
        ))}
      </div>
      <h3>{t("服务模式与加成", "서비스 방식과 할증")}</h3>
      <div className="form-grid three">
        <Field label={t("线上语音为线下的 %", "온라인 음성 = 오프라인의 %")}>
          <input
            name="onlinePercent"
            type="number"
            min="10"
            max="100"
            defaultValue={cfg.onlinePercent}
            required
          />
        </Field>
        <Field
          label={t(
            "紧急单判定：提前不足 小时",
            "긴급 기준: 시작까지 시간 미만",
          )}
        >
          <input
            name="urgentHours"
            type="number"
            min="0"
            max="72"
            defaultValue={cfg.urgentHours}
            required
          />
        </Field>
        <Field label={t("紧急加成 %", "긴급 할증 %")}>
          <input
            name="urgentPercent"
            type="number"
            min="0"
            max="200"
            defaultValue={cfg.urgentPercent}
            required
          />
        </Field>
        <Field label={t("夜间加成起始时刻", "야간 할증 시작 시각")}>
          <input
            name="nightFrom"
            type="time"
            lang={inputLang()}
            defaultValue={hhmm(cfg.nightFromMinute)}
            required
          />
        </Field>
        <Field label={t("夜间加成 %", "야간 할증 %")}>
          <input
            name="nightPercent"
            type="number"
            min="0"
            max="200"
            defaultValue={cfg.nightPercent}
            required
          />
        </Field>
        <Field label={t("周末 / 节假日加成 %", "주말·공휴일 할증 %")}>
          <input
            name="weekendPercent"
            type="number"
            min="0"
            max="200"
            defaultValue={cfg.weekendPercent}
            required
          />
        </Field>
        <Field label={t("线下最低计费 分钟", "오프라인 최소 과금 (분)")}>
          <input
            name="minOnsiteMinutes"
            type="number"
            min="0"
            max="720"
            defaultValue={cfg.minOnsiteMinutes}
            required
          />
        </Field>
        <Field label={t("线上最低计费 分钟", "온라인 최소 과금 (분)")}>
          <input
            name="minOnlineMinutes"
            type="number"
            min="0"
            max="720"
            defaultValue={cfg.minOnlineMinutes}
            required
          />
        </Field>
        <Field
          label={t("超时宽限 分钟（以内不计费）", "초과 유예 (분, 이내 무료)")}
        >
          <input
            name="overtimeGraceMinutes"
            type="number"
            min="0"
            max="120"
            defaultValue={cfg.overtimeGraceMinutes}
            required
          />
        </Field>
      </div>
      <Field
        label={t(
          "法定节假日（每行一个日期，格式 2026-01-01）",
          "공휴일 (한 줄에 하나, 예: 2026-01-01)",
        )}
      >
        <textarea
          rows="5"
          value={holidays}
          onChange={(e) => setHolidays(e.target.value)}
          placeholder={"2026-01-01\n2026-02-17"}
        />
      </Field>
      <div className="notice">
        {t(
          "场景加成（医疗 30%、医美与商务 20%，高级译员再加 10%–20%，上限 50%）写在代码里，需要调整请提出。所有改动只影响之后的新订单，已下单的价格不会变。",
          "상황 할증(의료 30%, 미용·비즈니스 20%, 상위 등급 10%–20% 가산, 상한 50%)은 코드에 정의되어 있습니다. 모든 변경은 이후 신규 예약에만 적용됩니다.",
        )}
      </div>
      <Button disabled={busy}>{t("保存价格设置", "요금 설정 저장")}</Button>
    </form>
  );
}
function AdminSettings({ session, save, busy }) {
  const s = session.settings;
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault();
        save("settings", Object.fromEntries(new FormData(e.currentTarget)));
      }}
    >
      <h3>{t("首页与帮助内容", "홈 화면 및 안내 문구")}</h3>
      {[
        ["heroTitle", t("首页标题", "홈 제목")],
        ["heroSubtitle", t("首页说明", "홈 설명")],
        ["support", t("客服联系方式", "고객지원 연락처")],
      ].map(([k, label]) => (
        <Field label={label} key={k}>
          <input name={k} defaultValue={s[k]} required />
        </Field>
      ))}
      {[
        ["rules", t("预约规则与取消约定", "예약 규칙 및 취소 약정")],
        ["faq", t("常见问题", "자주 묻는 질문")],
        [
          "paymentInstructions",
          t(
            "人工收款说明（启用前需核实经营与收款安排）",
            "수동 입금 안내 (사용 전 운영 및 수금 방식 확인 필요)",
          ),
        ],
      ].map(([k, label]) => (
        <Field label={label} key={k}>
          <textarea name={k} defaultValue={s[k]} />
        </Field>
      ))}
      <h3>{t("运营规则", "운영 규칙")}</h3>
      <div className="form-grid">
        {[
          ["commission", t("平台佣金比例 %", "플랫폼 수수료 %")],
          ["responseHours", t("接单响应期限 小时", "수락 응답 기한 (시간)")],
          ["paymentMinutes", t("付款期限 分钟", "결제 기한 (분)")],
          ["bufferMinutes", t("两单交通缓冲 分钟", "예약 간 이동 여유 (분)")],
          [
            "settlementHours",
            t("完成后结算等待期 小时", "완료 후 정산 대기 (시간)"),
          ],
        ].map(([k, label]) => (
          <Field label={label} key={k}>
            <input
              name={k}
              type="number"
              min={k === "commission" ? 0 : 1}
              max={k === "commission" ? 40 : k === "bufferMinutes" ? 180 : 168}
              defaultValue={s[k]}
              required
            />
          </Field>
        ))}
      </div>
      <div className="notice">
        在线支付未接入。人工收款还需服务器开启配置，填写说明不会自动启用。佣金修改仅影响新订单。
      </div>
      <Button disabled={busy}>
        {t("保存内容与规则", "문구 및 규칙 저장")}
      </Button>
    </form>
  );
}
function AdminUsers({ revision, save, busy, user, t }) {
  const { data, loading, error } = useLoad("/admin/users", revision);
  return (
    <State loading={loading} error={error}>
      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t("用户", "사용자")}</th>
              <th>{t("邮箱", "이메일")}</th>
              <th>{t("当前权限", "현재 권한")}</th>
              <th>{t("变更", "변경")}</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{pick(roles, u.role, t)}</td>
                <td>
                  {u.id === user.id ? (
                    t("当前账户", "현재 계정")
                  ) : (
                    <form
                      className="inline-form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        save("role", {
                          id: u.id,
                          role: new FormData(e.currentTarget).get("role"),
                        });
                      }}
                    >
                      <select name="role" defaultValue={u.role}>
                        {Object.entries(roles).map(([k, v]) => (
                          <option key={k} value={k}>
                            {/* Each entry is a [中文, 한국어] pair. Rendering the pair
                                itself makes React print both run together — the menu
                                read "游客이용자". Pick the reader's language. */}
                            {t(...v)}
                          </option>
                        ))}
                      </select>
                      <Button secondary disabled={busy}>
                        更新
                      </Button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </State>
  );
}
function AdminAudit({ revision }) {
  const { data, loading, error } = useLoad("/admin/audit", revision);
  return (
    <State loading={loading} error={error}>
      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t("时间", "시각")}</th>
              <th>{t("人员", "담당자")}</th>
              <th>{t("操作", "작업")}</th>
              <th>{t("原因或详情", "사유 또는 상세")}</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((a) => (
              <tr key={a.id}>
                <td>{kst(a.created)}</td>
                <td>{a.name || t("系统", "시스템")}</td>
                <td>
                  {a.action}
                  <small className="muted break">{a.target}</small>
                </td>
                <td>{a.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </State>
  );
}
startMobileRuntime()
  .catch(() => {})
  .finally(() => createRoot(document.getElementById("root")).render(<App />));
