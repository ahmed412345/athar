'use client'

import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Billboard, Environment, Lightformer, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { Amiri, Noto_Kufi_Arabic } from 'next/font/google'
import { Link } from '@/i18n/routing'
import {
  AlertTriangle,
  ArrowLeftRight,
  Compass,
  Gem,
  Headphones,
  HelpCircle,
  Home,
  Lock,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { getTex, boxGeo, planeGeo, cylGeo, latheGeo } from './lib3d'
import {
  ArtifactModel,
  InspectStage,
  StudioLights,
  bindInspectControls,
  makeInspectCtrl,
} from './artifacts3d'

const display = Amiri({ subsets: ['arabic', 'latin'], weight: ['400', '700'] })
const ui = Noto_Kufi_Arabic({ subsets: ['arabic', 'latin'], weight: ['400', '500', '600', '700'] })

const C = {
  black: '#080A09',
  charcoal: '#111412',
  gold: '#C29E68',
  champagne: '#D9BC8E',
  turquoise: '#2D8F8A',
  ivory: '#EAE4DA',
  gray: '#9E9B94',
  bronze: '#4E4337',
}

/* ───────────────────────── DATA ───────────────────────── */

/* البيانات حرفيًا من artifacts-from-excel.json — لا اختراع، لا تطبيع.
   القصة = «قصة الأثر» حرفيًا؛ وإن كانت فارغة فـ «نبذة مختصرة» (السرير والمنشات).
   القطع الأربع بلا أبعاد في الإكسل ليس لها حقل dims أصلًا. */

const ARTIFACTS = [
  { id: 'silverBed', world: 'palace', name: 'السرير الفضه لأمنيه هانم إلهامي', type: 'السرير', period: 'الاسره محمد علي', material: 'الفضة', dims: 'يزن 850 كيلوغرام', location: 'قصر الامير محمد علي بالمنيل', story: 'التصميم: سرير كلاسيكي فاخر مزود بأعمدة ومظلة مقوسة علوية.  \nالزخارف: يحتوي على تفاصيل دقيقة ونقوش خشبية معقدة تشبه الأرابيسك تملأ الهيكل والقوس العلوي.', audio: '06-silver-bed.mp3', pos: [-9.5, 0.16, -6.25], rot: 0, scale: 1, low: true },
  { id: 'porcelain', world: 'palace', name: 'مجموعه من الأواني الخزفية الزرقاء والبيضاء', type: 'أوانٍي خزفية زخرفية', period: 'العصر الحديث', material: 'الخزف', dims: null, location: 'قصر الامير محمد علي بالمنيل', story: 'تضم القاعة مجموعة من\n الأواني الخزفية ذات اللونين الأزرق والأبيض\nوتتناسق ألوانها مع البلاطات\n الخزفية الإسلامية التي تكسو جدران الصالون.', audio: '10-porcelain.mp3', pos: [-0.5, 1.15, -6.25], rot: 0, scale: 1 },
  { id: 'tapestry', world: 'palace', name: 'نسيج الأوبيسون', type: 'نسيج جداري زخرفي', period: 'العصر الحديث', material: 'المواد النسيج', dims: null, location: 'قصر الامير محمد علي بالمنيل', story: 'تُعرف الحجرة باسم حجرة الأوبيسون بسبب النسيج الفرنسي الذي يغطي جدرانها', audio: '11-aubusson.mp3', pos: [9, 0.16, -6.25], rot: 0, scale: 1, low: true },
  { id: 'carpet', world: 'palace', name: 'سجاده قشقائية فارسية', type: 'سجادة نسيجية زخرفية', period: 'العصر الحديث الأسرة محمد علي', material: 'الياف صوفية مصبوغة', dims: 'العرض من 149 إلى 158 سم، والطول من 267 إلى 274 سم.', location: 'قصر الامير محمد علي بالمنيل', story: 'عد السجادة نموذجًا للفن النسجي الفارسي، وقد نسبها الباحثون إلى قبائل القشقاي بجنوب إيران اعتمادًا على خصائص التصميم والألوان. وتتميز بوجود أربع وحدات زخرفية على هيئة معينات، تتضمن زخارف هندسية ونصف نباتية وأشكال الديكة.\nوقد تعرضت السجادة للتلف نتيجة عوامل التخزين والغبار والاستخدام السابق، ولذلك خضعت لدراسة علمية متخصصة تضمنت فحص الألياف والأصباغ باستخدام المجاهر والتحليل الطيفي والأشعة السينية، ثم وضع خطة لترميمها وصيانتها.', audio: '07-qashqai-carpet.mp3', pos: [-9.5, 0.16, 6.25], rot: Math.PI, scale: 1, low: true },
  { id: 'flyWhisks', world: 'palace', name: 'مجموعه المنشات', type: 'تحف أو شارات مرتبطة بأصحاب المراتب العليا', period: 'العصر الحديث القرن 19-20م', material: 'خامات منها من الذهب والفضة والعاج', dims: null, location: 'قصر الامير محمد علي بالمنيل', story: 'المنشّة من الأدوات أو الشارات المرتبطة بالمكانة الاجتماعية والمراتب العليا. \nوتكمن أهمية المجموعة في تنوع المواد المستخدمة في صناعتها واختلاف طرزها وزخارفها. \nوقد حاولت الدراسة تحديد أصولها الفنية ومعرفة ما إذا كانت صناعة محلية أم مستوردة.', audio: '08-fly-whisks.mp3', pos: [-0.5, 1.15, 6.25], rot: Math.PI, scale: 1.1 },
  { id: 'medallions', world: 'palace', name: 'مجموعه الأوسمة و الرصائع', type: 'أوسمة وميداليات وتحف معدنية', period: 'العصر الحديث الأسرة محمد علي', material: 'الذهب، والرصائع من الفضة، وبعضها مرصع بالأحجار الكريمة', dims: null, location: 'قصر الامير محمد علي بالمنيل', story: 'تضم المجموعة نماذج من الأوسمة والرصائع التي كانت ترتبط بالتكريم\n والمكانة الاجتماعية والسياسية وتوضح الدراسة\n طرق تشكيل المعادن والزخرفة والتطعيم بالأحجار الكريمة', audio: '09-medallions.mp3', pos: [9, 1.15, 6.25], rot: Math.PI, scale: 1.1 },

  { id: 'narmer', world: 'museum', name: 'صلاية الملك نعرمر', type: 'صلاية احتفالية ذات نقوش بارزة', period: 'أواخر عصر ما قبل الاسرات /بداية عصر الاسرات', material: 'مصنوع من حجر الشست الأخضر', dims: 'الارتفاع 64 سم، العرض 42 سم', location: 'تعرض في المتحف المصري بالتحرير', story: 'تعد صلاية نعرمر من أشهر الآثار التي توضح تطور الفن والتعبير السياسي في مصر القديمة. نُقشت على وجهيها مناظر للملك نعرمر في أوضاع ملكية وانتصارية، منها ظهوره مرتديًا التاج الأبيض لمصر العليا وهو يرفع صولجانه أمام أحد الأسرى. وتظهر على الوجه الآخر رموز ومناظر مرتبطة بالملك والسيطرة على الأقاليم. ويرى كثير من الباحثين أن الصلاية تعبر عن توحيد مصر العليا والسفلى أو ترسيخ سلطة الملك على البلاد. اكتشفها كويبل وجرين خلال حفائرهما في نخن عامي 1897–1898.', audio: '01-narmer.mp3', pos: [26.75, 1.15, -6.25], rot: 0, scale: 1 },
  { id: 'khufu', world: 'museum', name: 'تمثال الملك خوفو الصغير', type: 'تمثال ملكي صغير', period: 'الدولة القديمة - الأسرة الرابعة-عصر الملك خوفو', material: 'مصنوع من العاج', dims: 'الارتفاع 7.5 سم والطول 2.5 سم', location: 'المتحف المصري بالتحرير قاعة 37 الدور الارضي', story: 'عصر الملك خوفو، حوالي 2589–2566 ق.م وفقًا للتأريخ المنشور بالمتحف.\nقصة الأثر: عُثر على هذا التمثال الصغير عام 1903 أثناء أعمال التنقيب في أبيدوس. ويمثل الملك خوفو جالسًا على العرش، مرتديًا التاج الأحمر لمصر السفلى، ويحمل في يده اليمنى أداة ملكية. ويظهر اسم الملك محفورًا بجانب العرش. وتكمن أهميته في أنه يُعد التمثيل المجسم الوحيد المعروف للملك خوفو، صاحب الهرم الأكبر بالجيزة، وفقًا لوصف المتحف.', audio: '02-khufu.mp3', pos: [36.25, 1.15, -6.25], rot: 0, scale: 1.15 },
  { id: 'scribe', world: 'museum', name: 'تمثال الكاتب الجالس', type: 'تمثال فردي جنائزي', period: 'الدولة القديمة -الاسرة الخامسة', material: 'الحجر الجيري الملون والعينات مطعمتان ببلور الصخر والكالسيت والنحاس', dims: 'الارتفاع 51 سم', location: 'المتحف المصري بالتحرير الدور الأرضي قاعة 42', story: 'كان كبار الموظفين في مصر القديمة يحرصون علي وضع تماثيل لهم داخل مقابرهم خاصة إذا كانوا يعملون في الكتابة والإدارة. \nيظهر التمثال صاحبه في وضع الكاتب الجالس حيث تتقاطع ساقاه اسفل لفافة البردي وكانت يده اليمني تمسك قلما من البوص بينما تمسك يده اليسري اللفافة وقد صنعت العينين بطريقة دقيقة باستخدام مواد مختلفة لاضفاء مظهر واقعي علي الوجه .ولأن التمثال لايحمل نقوش فان هويته تزال مجهولة', audio: '03-scribe.mp3', pos: [45.5, 1.15, -6.25], rot: 0, scale: 1.3 },
  { id: 'djoser', world: 'museum', name: 'تمثال الملك زوسر', type: 'تمثال ملكي بالحجم الطبيعي', period: 'الدولة القديمة -الاسرة الثالثة', material: 'الحجر الجيري الملون', dims: '95.5 ×45.3×الأبعاد: 142 سم', location: 'المتحف المصري بالتحرير الدور الأرضي قاعة 46', story: 'تاريخ المقتنى: الأسرة الثالثة، عصر الملك زوسر، حوالي 2592–2566 ق.م وفقًا لتأريخ موقع المتحف.\nقصة الأثر: يمثل التمثال الملك زوسر جالسًا على عرشه، وهو أحد أهم ملوك الأسرة الثالثة وصاحب الهرم المدرج في سقارة. عُثر عليه داخل السرداب الموجود شرق الهرم خلال حفائر مصلحة الآثار المصرية في عامي 1924–1925. وكان التمثال في الأصل ملونًا، كما كانت عيناه مطعمتين ببلور الصخر والأوبسيديان، لكنهما فُقدتا نتيجة أعمال السرقة القديمة. ويحمل قاعدة التمثال ألقاب الملك واسمه الحوري «نتجر خت»، أي «جسده إلهي».', audio: '04-djoser.mp3', pos: [28, 1.15, 6.25], rot: Math.PI, scale: 1 },
  { id: 'hetepdief', world: 'museum', name: 'تمثال حتب دي اف', type: 'تمثال فردي في وضع التعبد', period: 'أواخر الأسرة الثانية', material: 'الجرانيت الأحمر', dims: 'الارتفاع 39 سم', location: 'المتحف المصري بالتحرير الدور الأرضي قاعة 43', story: 'يمثل التمثال حتب دي اف الذي كلن يعمل كاهنا جنائزيا في عهد الملوك الثلاثة الأوائل من الأسرة الثانية : حتب سخموي و رع نب و ني نتجر ويظهر في وضع غير تقليدي حيث يجثو علي ركبتيه في هيئة تعبر عن الصلاة او التبجيل ويظهر علي الجزء الخلفي من كتفه اسماء الملوك الثلاثة', audio: '05-hetepdief.mp3', pos: [42, 1.15, 6.25], rot: Math.PI, scale: 1.3 },
]
const ART = Object.fromEntries(ARTIFACTS.map((a) => [a.id, a]))

const WORLD_ORDER = ['palace', 'museum']

/* مخطط الجدران: [x, z, w(x), d(z), h, mat]
   القصر: قاعة x من -14 إلى 14، z من -10 إلى 10؛ ممر مركزي z من -2.5 إلى 2.5.
   المتحف: قاعة x من 22 إلى 50، z من -10 إلى 10. الأسقف 6م؛ الغرف السرية 3.5م. */
const WORLDS = {
  palace: {
    id: 'palace', name: 'قصر الأمير محمد علي', tile: 4,
    spawn: [-12, 0],
    gate: { pos: [13.4, 0, 0], rot: -Math.PI / 2, to: 'museum' },
    unlock: null,
    cartouches: [
      { id: 's1', pos: [-2, -12] },
      { id: 's2', pos: [12, 12] },
    ],
    walls: [
      [-8.5, -10, 11, 0.6, 6, 'wall'],
      [6.5, -10, 15, 0.6, 6, 'wall'],
      [-1.5, 10, 25, 0.6, 6, 'wall'],
      [13.5, 10, 1, 0.6, 6, 'wall'],
      [-14, 0, 0.6, 20, 6, 'wall'],
      [14, 0, 0.6, 20, 6, 'wall'],
      [-5, -6.25, 0.6, 7.5, 6, 'wall'],
      [-5, 6.25, 0.6, 7.5, 6, 'wall'],
      [4, -6.25, 0.6, 7.5, 6, 'wall'],
      [4, 6.25, 0.6, 7.5, 6, 'wall'],
      [-12.375, -2.5, 3.25, 0.6, 6, 'wall'],
      [-5, -2.5, 6.5, 0.6, 6, 'wall'],
      [4.25, -2.5, 7, 0.6, 6, 'wall'],
      [12.125, -2.5, 3.75, 0.6, 6, 'wall'],
      [-12.375, 2.5, 3.25, 0.6, 6, 'wall'],
      [-5, 2.5, 6.5, 0.6, 6, 'wall'],
      [4.25, 2.5, 7, 0.6, 6, 'wall'],
      [12.125, 2.5, 3.75, 0.6, 6, 'wall'],
      [-2, -14, 4, 0.6, 3.5, 'darkWall'],
      [-4, -12, 0.6, 4, 3.5, 'darkWall'],
      [0, -12, 0.6, 4, 3.5, 'darkWall'],
      [12, 14, 4, 0.6, 3.5, 'darkWall'],
      [10, 12, 0.6, 4, 3.5, 'darkWall'],
      [14, 12, 0.6, 4, 3.5, 'darkWall'],
    ],
    cols: [
      { x: -9.5, z: -8, r: 0.55 }, { x: -0.5, z: -8, r: 0.55 }, { x: 9, z: -8, r: 0.55 },
      { x: -9.5, z: 8, r: 0.55 }, { x: -0.5, z: 8, r: 0.55 }, { x: 9, z: 8, r: 0.55 },
    ],
    extras: [
      { x: -9.5, z: -6.25, w: 1.36, d: 1.36 },
      { x: -0.5, z: -6.25, w: 1.36, d: 1.36 },
      { x: 9, z: -6.25, w: 1.36, d: 1.36 },
      { x: -9.5, z: 6.25, w: 3.4, d: 2.1 },
      { x: -0.5, z: 6.25, w: 1.36, d: 1.36 },
      { x: 9, z: 6.25, w: 1.36, d: 1.36 },
    ],
  },
  museum: {
    id: 'museum', name: 'المتحف المصري بالتحرير', tile: 3,
    spawn: [24, 0],
    gate: { pos: [22.6, 0, 0], rot: Math.PI / 2, to: 'palace' },
    unlock: { world: 'palace', count: 6 },
    cartouches: [
      { id: 's3', pos: [37, 12] },
    ],
    walls: [
      [22, 0, 0.6, 20, 6, 'wall'],
      [50, 0, 0.6, 20, 6, 'wall'],
      [36, -10, 28, 0.6, 6, 'wall'],
      [29, 10, 14, 0.6, 6, 'wall'],
      [44, 10, 12, 0.6, 6, 'wall'],
      [31.5, -6.25, 0.6, 7.5, 6, 'wall'],
      [41, -6.25, 0.6, 7.5, 6, 'wall'],
      [34, 6.25, 0.6, 7.5, 6, 'wall'],
      [23.75, -2.5, 3.5, 0.6, 6, 'wall'],
      [31.5, -2.5, 7, 0.6, 6, 'wall'],
      [40.875, -2.5, 6.75, 0.6, 6, 'wall'],
      [48.375, -2.5, 3.25, 0.6, 6, 'wall'],
      [24.375, 2.5, 4.75, 0.6, 6, 'wall'],
      [35, 2.5, 11.5, 0.6, 6, 'wall'],
      [46.625, 2.5, 6.75, 0.6, 6, 'wall'],
      [37, 14, 4, 0.6, 3.5, 'darkWall'],
      [35, 12, 0.6, 4, 3.5, 'darkWall'],
      [39, 12, 0.6, 4, 3.5, 'darkWall'],
    ],
    cols: [
      { x: 26.75, z: -8, r: 0.55 }, { x: 36.25, z: -8, r: 0.55 }, { x: 45.5, z: -8, r: 0.55 },
      { x: 28, z: 8, r: 0.55 }, { x: 42, z: 8, r: 0.55 },
    ],
    extras: [
      { x: 26.75, z: -6.25, w: 1.36, d: 1.36 },
      { x: 36.25, z: -6.25, w: 1.36, d: 1.36 },
      { x: 45.5, z: -6.25, w: 1.36, d: 1.36 },
      { x: 28, z: 6.25, w: 1.36, d: 1.36 },
      { x: 42, z: 6.25, w: 1.36, d: 1.36 },
    ],
  },
}

const CARTOUCHES = ['s1', 's2', 's3']

const ACHIEVEMENTS = [
  { id: 'first', name: 'أول اكتشاف', desc: 'اجمع أول قطعة أثرية', check: (s) => s.collected.length >= 1 },
  { id: 'hunter', name: 'صائد الكنوز', desc: 'اجمع 6 قطع أثرية', check: (s) => s.collected.length >= 6 },
  { id: 'palace', name: 'مستكشف القصر', desc: 'اجمع كل قطع قصر الأمير محمد علي', check: (s, set) => ARTIFACTS.filter((a) => a.world === 'palace').every((a) => set.has(a.id)) },
  { id: 'museum', name: 'مستكشف المتحف', desc: 'اجمع كل قطع المتحف المصري بالتحرير', check: (s, set) => ARTIFACTS.filter((a) => a.world === 'museum').every((a) => set.has(a.id)) },
  { id: 'secrets', name: 'مكتشف الأسرار', desc: 'اعثر على المواقع السرية الثلاثة', check: (s) => s.secrets.length >= 3 },
  { id: 'expert', name: 'خبير الآثار', desc: 'اجمع القطع الإحدى عشرة كلها', check: (s) => s.collected.length >= ARTIFACTS.length },
]
const ACH = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]))

const SAVE_KEY = 'athari-save-v2'
const MUTE_KEY = 'athari-muted-v1'
const DEFAULT_SAVE = { collected: [], secrets: [], achievements: [], visited: ['palace'], world: 'palace' }

function unlockedWorlds(set) {
  const count = (w) => ARTIFACTS.filter((a) => a.world === w && set.has(a.id)).length
  return Object.fromEntries(WORLD_ORDER.map((w) => {
    const u = WORLDS[w].unlock
    return [w, !u || count(u.world) >= u.count]
  }))
}

/* أرقام عربية مشرقية + تنسيق زمن mm:ss للسرد الصوتي */
const toAr = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])
function fmtTime(s) {
  if (!s || !isFinite(s)) return '٠:٠٠'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${toAr(m)}:${toAr(String(sec).padStart(2, '0'))}`
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

function useWorldMats() {
  return useMemo(() => {
    const mk = (key, o = {}) => {
      const t = getTex(key)
      return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.4, roughness: 0.92, ...o })
    }
    return {
      floor: mk('floor'),
      darkFloor: mk('darkFloor', { roughness: 0.95 }),
      wall: mk('wall'),
      darkWall: new THREE.MeshStandardMaterial({ color: '#4a4034', roughness: 0.95 }),
      ceil: new THREE.MeshStandardMaterial({ color: '#241c12', roughness: 1 }),
      tile: mk('tile', { bumpScale: 0.4 }),
      carpet: mk('carpet', { roughness: 0.95, bumpScale: 0.3 }),
      column: new THREE.MeshStandardMaterial({ color: '#9a8468', roughness: 0.85 }),
      ped: new THREE.MeshStandardMaterial({ color: '#6b5a40', roughness: 0.9 }),
      pedTop: new THREE.MeshStandardMaterial({ color: '#8a7a5c', roughness: 0.85 }),
      gold: new THREE.MeshStandardMaterial({ color: '#C9A46A', metalness: 0.6, roughness: 0.4, emissive: '#332200', emissiveIntensity: 0.5 }),
      goldBright: new THREE.MeshStandardMaterial({ color: '#D4AF37', metalness: 0.9, roughness: 0.3, emissive: '#554400', emissiveIntensity: 0.6 }),
      goldTrim: new THREE.MeshStandardMaterial({ color: '#c9a05a', metalness: 1, roughness: 0.3 }),
      dark: new THREE.MeshStandardMaterial({ color: '#14100a', roughness: 1 }),
      granite: new THREE.MeshStandardMaterial({ color: '#2f2a27', roughness: 0.45, metalness: 0.1 }),
      bronze: new THREE.MeshStandardMaterial({ color: '#8a6a42', metalness: 0.85, roughness: 0.4 }),
      lantern: new THREE.MeshStandardMaterial({ color: '#ffb867', emissive: '#ff9a3d', emissiveIntensity: 2.2 }),
    }
  }, [])
}

/* خامات بسيطة لقطع العالم (مصابيح/بوابات) */
const GoldPBR = (p) => <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.28} {...p} />
const WoodDark = (p) => <meshStandardMaterial color="#3a2a18" map={getTex('wood')} roughness={0.75} {...p} />

/* ───────────────────────── WORLD PIECES ───────────────────────── */

function Walls({ list, m, tile }) {
  return list.map((w, i) => (
    <mesh key={i} position={[w[0], w[4] / 2, w[1]]} geometry={boxGeo(w[2], w[4], w[3], tile)} material={m[w[5]]} castShadow receiveShadow />
  ))
}

function Gate({ pos, rot, unlocked, m }) {
  const glow = useRef()
  useFrame((s) => {
    if (glow.current) {
      glow.current.material.opacity = (unlocked ? 0.55 : 0.18) + Math.sin(s.clock.elapsedTime * 2) * 0.08
    }
  })
  return (
    <group position={pos} rotation={[0, rot ?? Math.PI, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.65, 1.9, -0.1]} geometry={boxGeo(0.6, 3.8, 0.8, 2)} material={m.wall} castShadow receiveShadow />
      ))}
      <mesh position={[0, 4.05, -0.1]} geometry={boxGeo(4.1, 0.6, 1, 2)} material={m.goldTrim} castShadow />
      <mesh position={[0, 1.8, -0.04]}>
        <planeGeometry args={[2.7, 3.6]} />
        <meshBasicMaterial color="#030303" />
      </mesh>
      <mesh ref={glow} position={[0, 1.8, 0]}>
        <planeGeometry args={[2.7, 3.6]} />
        <meshBasicMaterial map={getTex('portal')} color={unlocked ? C.turquoise : C.gray} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {unlocked && <Sparkles count={20} scale={[2.6, 3.4, 0.6]} position={[0, 1.8, 0.3]} size={2.5} speed={0.4} color={C.turquoise} opacity={0.8} />}
    </group>
  )
}

/* الخرطوشة الذهبية — تُجمع بالاقتراب (< 1.7م) */
function Cartouche({ pos }) {
  const ref = useRef()
  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = s.clock.elapsedTime * 0.5
  })
  return (
    <group position={[pos[0], 1.5, pos[1]]}>
      <group ref={ref}>
        <mesh>
          <torusGeometry args={[0.34, 0.05, 10, 28]} />
          <GoldPBR />
        </mesh>
        <mesh>
          <boxGeometry args={[0.2, 0.52, 0.07]} />
          <GoldPBR />
        </mesh>
      </group>
      <sprite scale={[2.4, 2.4, 1]}>
        <spriteMaterial map={getTex('halo')} color="#D4AF37" transparent opacity={0.5} depthWrite={false} fog={false} />
      </sprite>
    </group>
  )
}

/* عمود القاعة (ارتفاع 6م) */
function HallColumn({ x, z, m }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.12, 0]} geometry={boxGeo(1.4, 0.25, 1.4, 2)} material={m.ped} castShadow receiveShadow />
      <mesh position={[0, 2.85, 0]} geometry={cylGeo(0.5, 0.6, 5.2, 3, 12)} material={m.column} castShadow receiveShadow />
      <mesh position={[0, 5.6, 0]} geometry={boxGeo(1.3, 0.3, 1.3, 2)} material={m.gold} castShadow />
      <mesh position={[0, 5.85, 0]} geometry={boxGeo(1.4, 0.25, 1.4, 2)} material={m.ped} castShadow />
    </group>
  )
}

/* مصباح معلّق — كرته تُطفأ في المتحف المظلم */
function Lamp({ x, y, z, on }) {
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 1.2, 6]} />
        <WoodDark />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.22, 12, 10]} />
        {on ? <meshBasicMaterial color="#ffd98a" /> : <meshBasicMaterial color="#1a1512" />}
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.03, 8, 20]} />
        <GoldPBR />
      </mesh>
      {on && <pointLight position={[0, 0, 0]} color="#ff9a3d" intensity={6} distance={10} decay={2} />}
    </group>
  )
}

/* إطار ذهبي حول فتحة سرية */
function GoldFrame({ x, z, w, h, m }) {
  const t = 0.12
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h, 0]} geometry={boxGeo(w, t, t, 1)} material={m.goldBright} />
      <mesh position={[0, 0.35, 0]} geometry={boxGeo(w, t, t, 1)} material={m.goldBright} />
      <mesh position={[-w / 2, h / 2, 0]} geometry={boxGeo(t, h, t, 1)} material={m.goldBright} />
      <mesh position={[w / 2, h / 2, 0]} geometry={boxGeo(t, h, t, 1)} material={m.goldBright} />
    </group>
  )
}

function Pedestal({ x, z, m }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.52, 0]} geometry={cylGeo(0.62, 0.72, 1.05, 2, 14)} material={m.ped} castShadow receiveShadow />
      <mesh position={[0, 1.1, 0]} geometry={boxGeo(1.35, 0.1, 1.35, 1.5)} material={m.pedTop} castShadow receiveShadow />
    </group>
  )
}

function LowPlatform({ x, z, m }) {
  return (
    <mesh position={[x, 0.08, z]} geometry={boxGeo(3.4, 0.16, 2.1, 2)} material={m.ped} castShadow receiveShadow />
  )
}

/* كشاف عرض فوق كل قطعة: ضيّق قصير المدى في المتحف، أوسع في القصر */
function ArtSpot({ x, top, z, dark }) {
  const light = useRef()
  const target = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => {
    target.position.set(x, top + 0.3, z)
    if (light.current) light.current.target = target
  }, [target, x, top, z])
  return (
    <>
      <spotLight ref={light} position={[x, 4.4, z]} angle={dark ? 0.38 : 0.55} penumbra={0.6} intensity={dark ? 2.2 : 1.1} distance={dark ? 6 : 10} decay={1} color="#ffd9a0" />
      <primitive object={target} />
    </>
  )
}

function SecretRoomLight({ x, z }) {
  return <pointLight position={[x, 2.6, z]} color="#D4AF37" intensity={0.55} distance={7} decay={1.8} />
}

function ArtifactInWorld({ a, onPick }) {
  const inner = useRef()
  const halo = useRef()
  const ringGeo = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * Math.PI * 2
      pts.push(new THREE.Vector3(0, Math.cos(t) * 1.35, Math.sin(t) * 0.85))
    }
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (inner.current) {
      inner.current.position.y = 0.04 + Math.sin(t * 1.5 + a.pos[0]) * 0.03
      inner.current.rotation.y = a.rot + Math.sin(t * 0.45 + a.pos[2]) * 0.3
    }
    if (halo.current) {
      const d = Math.hypot(s.camera.position.x - a.pos[0], s.camera.position.z - a.pos[2])
      halo.current.material.opacity = THREE.MathUtils.clamp((11 - d) / 11, 0, 1) * 0.4 * (0.75 + 0.25 * Math.sin(t * 3))
    }
  })
  return (
    <group position={a.pos}>
      <group
        ref={inner}
        scale={a.scale}
        onClick={(e) => {
          if (e.delta > 8) return
          e.stopPropagation()
          onPick(a.id, e.distance)
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = '' }}
      >
        <ArtifactModel id={a.id} />
      </group>
      <group position={[0, 1.35, 0]}>
        <lineLoop geometry={ringGeo}>
          <lineBasicMaterial color={C.turquoise} transparent opacity={0.9} fog={false} />
        </lineLoop>
        <sprite scale={[3.2, 3.2, 1]}>
          <spriteMaterial map={getTex('halo')} color={C.turquoise} transparent opacity={0.32} depthWrite={false} fog={false} />
        </sprite>
      </group>
      <Billboard position={[0, 1.35, 0]}>
        <mesh ref={halo}>
          <planeGeometry args={[1.5, 1.5]} />
          <meshBasicMaterial map={getTex('halo')} color={C.champagne} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </Billboard>
      <Sparkles count={12} scale={[0.9, 0.9, 0.9]} position={[0, 1.35, 0]} size={2.2} speed={0.3} color={C.champagne} opacity={0.75} />
    </group>
  )
}

/* ── Palace: قصر الأمير محمد علي — مضيء ── */

function PalaceScene({ m }) {
  const W = WORLDS.palace
  return (
    <>
      <color attach="background" args={['#0b0e0d']} />
      <fogExp2 attach="fog" args={['#050707', 0.016]} />
      <hemisphereLight args={['#e8cfa0', '#2a1c10', 0.55]} />
      <ambientLight intensity={0.3} />
      <Environment resolution={32} environmentIntensity={0.35}>
        <Lightformer form="rect" intensity={1.5} color="#ffd9a6" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
        <Lightformer intensity={0.6} color={C.turquoise} position={[-6, 2, -4]} scale={[4, 4, 1]} />
      </Environment>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} geometry={planeGeo(28, 20, 4)} material={m.floor} receiveShadow />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6, 0]} geometry={planeGeo(28, 20, 4)} material={m.ceil} />
      <Walls list={W.walls} m={m} tile={W.tile} />

      {/* أرضيات وأسقف الغرف السرية */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0, -12]} geometry={planeGeo(4, 4, 2)} material={m.darkFloor} receiveShadow />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[-2, 3.5, -12]} geometry={planeGeo(4, 4, 2)} material={m.dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[12, 0, 12]} geometry={planeGeo(4, 4, 2)} material={m.darkFloor} receiveShadow />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[12, 3.5, 12]} geometry={planeGeo(4, 4, 2)} material={m.dark} />

      {/* شريط البلاط الأزرق-الأبيض — مقسَّم عند فتحتَي الغرف السرية */}
      <mesh position={[-8.5, 0.85, -9.66]} geometry={boxGeo(11, 1.1, 0.08, 2)} material={m.tile} />
      <mesh position={[6.5, 0.85, -9.66]} geometry={boxGeo(15, 1.1, 0.08, 2)} material={m.tile} />
      <mesh position={[-1.5, 0.85, 9.66]} geometry={boxGeo(25, 1.1, 0.08, 2)} material={m.tile} />
      <mesh position={[13.5, 0.85, 9.66]} geometry={boxGeo(1, 1.1, 0.08, 2)} material={m.tile} />
      <mesh position={[-13.66, 0.85, 0]} geometry={boxGeo(0.08, 1.1, 20, 2)} material={m.tile} />

      {/* شريط ذهبي أعلى الجدران */}
      <mesh position={[0, 5.4, -9.7]} geometry={boxGeo(28, 0.18, 0.1, 2)} material={m.gold} />
      <mesh position={[0, 5.4, 9.7]} geometry={boxGeo(28, 0.18, 0.1, 2)} material={m.gold} />
      <mesh position={[-13.7, 5.4, 0]} geometry={boxGeo(0.1, 0.18, 20, 2)} material={m.gold} />
      <mesh position={[13.7, 5.4, 0]} geometry={boxGeo(0.1, 0.18, 20, 2)} material={m.gold} />

      {W.cols.map((c, i) => <HallColumn key={i} x={c.x} z={c.z} m={m} />)}

      <Lamp x={-9} y={4.4} z={0} on />
      <Lamp x={0} y={4.4} z={0} on />
      <Lamp x={9} y={4.4} z={0} on />

      {/* سجاد أحمر على الممر */}
      {[-11, -5.5, 0, 5.5, 11].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, 0]} geometry={planeGeo(4.6, 2.6, 1)} material={m.carpet} receiveShadow />
      ))}

      {/* إطارات ذهبية متوهجة حول الفتحات السرية + توهج ذهبي */}
      <GoldFrame x={-2} z={-10} w={2.4} h={3.2} m={m} />
      <GoldFrame x={12} z={10} w={2.4} h={3.2} m={m} />
      <sprite position={[-2, 1.6, -9.6]} scale={[3, 3, 1]}>
        <spriteMaterial map={getTex('halo')} color="#D4AF37" transparent opacity={0.55} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={[12, 1.6, 9.6]} scale={[3, 3, 1]}>
        <spriteMaterial map={getTex('halo')} color="#D4AF37" transparent opacity={0.55} depthWrite={false} fog={false} />
      </sprite>
      <SecretRoomLight x={-2} z={-12} />
      <SecretRoomLight x={12} z={12} />

      <Sparkles count={120} scale={[24, 5, 16]} position={[0, 3, 0]} size={2} speed={0.15} opacity={0.35} color={C.champagne} />
    </>
  )
}

/* ── Museum: المتحف المصري بالتحرير — مظلم ── */

function MuseumScene({ m }) {
  const W = WORLDS.museum
  return (
    <>
      <color attach="background" args={['#030404']} />
      <fogExp2 attach="fog" args={['#050707', 0.12]} />
      <hemisphereLight args={['#3a3328', '#050404', 0.03]} />
      <ambientLight intensity={0.03} />
      <Environment resolution={32} environmentIntensity={0.15}>
        <Lightformer intensity={1} color="#ff9a3d" position={[0, 3, 2]} scale={[6, 3, 1]} />
      </Environment>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[36, 0, 0]} geometry={planeGeo(28, 20, 4)} material={m.floor} receiveShadow />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[36, 6, 0]} geometry={planeGeo(28, 20, 4)} material={m.ceil} />
      <Walls list={W.walls} m={m} tile={W.tile} />

      {/* أرضية وسقف الغرفة السرية */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[37, 0, 12]} geometry={planeGeo(4, 4, 2)} material={m.darkFloor} receiveShadow />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[37, 3.5, 12]} geometry={planeGeo(4, 4, 2)} material={m.dark} />

      {/* شريط ذهبي أعلى الجدران */}
      <mesh position={[36, 5.4, -9.7]} geometry={boxGeo(28, 0.18, 0.1, 2)} material={m.gold} />
      <mesh position={[36, 5.4, 9.7]} geometry={boxGeo(28, 0.18, 0.1, 2)} material={m.gold} />
      <mesh position={[49.7, 5.4, 0]} geometry={boxGeo(0.1, 0.18, 20, 2)} material={m.gold} />
      <mesh position={[22.3, 5.4, 0]} geometry={boxGeo(0.1, 0.18, 20, 2)} material={m.gold} />

      {W.cols.map((c, i) => <HallColumn key={i} x={c.x} z={c.z} m={m} />)}

      {/* مصابيح مطفأة في الظلام — كراتها معتمة */}
      <Lamp x={27} y={4.4} z={0} on={false} />
      <Lamp x={36} y={4.4} z={0} on={false} />
      <Lamp x={45} y={4.4} z={0} on={false} />

      {/* لوحات جدارية مؤطرة */}
      {[[27, -9.6], [36, -9.6], [45, -9.6], [27, 9.6], [45, 9.6]].map(([x, z]) => (
        <group key={`${x}${z}`}>
          <mesh position={[x, 3.2, z]} geometry={boxGeo(3.4, 2.2, 0.1, 2)} material={m.gold} />
          <mesh position={[x, 3.2, z]} geometry={boxGeo(3.1, 1.9, 0.12, 2)} material={m.dark} />
        </group>
      ))}

      {/* إطار ذهبي متوهج حول الفتحة السرية + توهج ذهبي */}
      <GoldFrame x={37} z={10} w={2.4} h={3.2} m={m} />
      <sprite position={[37, 1.6, 9.6]} scale={[3, 3, 1]}>
        <spriteMaterial map={getTex('halo')} color="#D4AF37" transparent opacity={0.55} depthWrite={false} fog={false} />
      </sprite>
      <SecretRoomLight x={37} z={12} />

      <Sparkles count={60} scale={[24, 4, 16]} position={[36, 2, 0]} size={1.6} speed={0.1} opacity={0.25} color={C.champagne} />
    </>
  )
}

function World({ id, collected, secrets, gateUnlocked, onPick }) {
  const m = useWorldMats()
  const W = WORLDS[id]
  const all = ARTIFACTS.filter((a) => a.world === id)
  const arts = all.filter((a) => !collected.has(a.id))
  const dark = id === 'museum'
  return (
    <>
      {id === 'palace' ? <PalaceScene m={m} /> : <MuseumScene m={m} />}
      {all.map((a) => (a.low ? <LowPlatform key={a.id} x={a.pos[0]} z={a.pos[2]} m={m} /> : <Pedestal key={a.id} x={a.pos[0]} z={a.pos[2]} m={m} />))}
      <Gate pos={W.gate.pos} rot={W.gate.rot} unlocked={gateUnlocked} m={m} />
      {W.cartouches.map((c) => !secrets.includes(c.id) && <Cartouche key={c.id} pos={c.pos} />)}
      {arts.map((a) => <ArtifactInWorld key={a.id} a={a} onPick={onPick} />)}
      {all.map((a) => <ArtSpot key={a.id} x={a.pos[0]} top={a.pos[1]} z={a.pos[2]} dark={dark} />)}
    </>
  )
}

/* ───────────────────────── PLAYER ───────────────────────── */

function blocked(x, z, cols) {
  const r = 0.34
  for (const c of cols) {
    if (c.r != null) {
      if (Math.hypot(x - c.x, z - c.z) < c.r + r) return true
    } else if (Math.abs(x - c.x) < c.w / 2 + r && Math.abs(z - c.z) < c.d / 2 + r) return true
  }
  return false
}

function Player({ intro, active, posRef, lookRef, keysRef, joyRef, colliders, targets, onNear, onSecret, lantern }) {
  const camera = useThree((s) => s.camera)
  const light = useRef()
  const nearKey = useRef(null)
  const bob = useRef(0)
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    camera.rotation.order = 'YXZ'
    if (intro) {
      const t = state.clock.elapsedTime
      camera.position.set(Math.sin(t * 0.12) * 4, 2.6 + Math.sin(t * 0.3) * 0.25, 0)
      camera.lookAt(0, 2.5, -4)
    } else {
      const p = posRef.current
      const look = lookRef.current
      if (active) {
        const k = keysRef.current
        if (k.ArrowLeft) look.yaw += 1.8 * dt
        if (k.ArrowRight) look.yaw -= 1.8 * dt
        let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - joyRef.current.y
        let s = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + joyRef.current.x
        const len = Math.hypot(f, s)
        if (len > 1) { f /= len; s /= len }
        if (len > 0.05) {
          const speed = k.ShiftLeft || k.ShiftRight ? 5.6 : 3.4
          const sy = Math.sin(look.yaw), cy = Math.cos(look.yaw)
          const dx = (-sy * f + cy * s) * speed * dt
          const dz = (-cy * f - sy * s) * speed * dt
          if (!blocked(p.x + dx, p.z, colliders)) p.x += dx
          if (!blocked(p.x, p.z + dz, colliders)) p.z += dz
          bob.current += dt * speed * 2.3 * Math.min(len, 1)
        }
      }
      camera.position.set(p.x, 1.65 + Math.sin(bob.current) * 0.035, p.z)
      camera.rotation.set(look.pitch, look.yaw, 0)

      if (active) {
        let best = null, bestD = Infinity
        for (const tg of targets) {
          const d = Math.hypot(tg.x - p.x, tg.z - p.z)
          if (tg.type === 'secret') { if (d < 1.7) onSecret(tg.id); continue }
          if (d < tg.r && d < bestD) { best = tg.key; bestD = d }
        }
        if (best !== nearKey.current) { nearKey.current = best; onNear(best) }
      }
    }
    if (light.current) light.current.position.copy(camera.position)
  })
  return <pointLight ref={light} color="#ffd6a0" intensity={lantern} distance={10} decay={2} />
}

/* ───────────────────────── INSPECTION ───────────────────────── */

function InspectOverlay({ artifact, mode, onAdd, onClose, audio, muted, stageRef, ctrlRef }) {
  const [adding, setAdding] = useState(false)
  const [auto, setAuto] = useState(true)
  const addTimerRef = useRef(null)

  useEffect(() => {
    document.body.style.cursor = ''
    return () => {
      if (addTimerRef.current) clearTimeout(addTimerRef.current)
    }
  }, [])

  const add = () => {
    if (adding) return
    setAdding(true)
    addTimerRef.current = setTimeout(onAdd, 900)
  }

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    return bindInspectControls(el, ctrlRef.current)
  }, [stageRef, ctrlRef])

  const zoom = (f) => { const k = ctrlRef.current; k.zoom = Math.min(3.2, Math.max(0.6, k.zoom * f)); k.idle = performance.now() }
  const reset = () => { const k = ctrlRef.current; k.yaw = k.home.yaw; k.pitch = k.home.pitch; k.zoom = 1; k.idle = 0 }
  const toggleAuto = () => { const k = ctrlRef.current; k.auto = !k.auto; k.idle = 0; setAuto(k.auto) }
  const pct = audio.state.duration ? Math.min(100, (audio.state.current / audio.state.duration) * 100) : 0
  const ctl = 'flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-[#080A09]/75 text-[#EAE4DA] backdrop-blur-sm transition-colors hover:border-[#C29E68]/60 hover:text-[#D9BC8E]'

  return (
    <div role="dialog" aria-modal="true" aria-label={artifact.name} className="absolute inset-0 z-40 flex items-center justify-center p-2 sm:p-4 md:p-6" style={{ animation: 'athari-in .35s ease-out' }}>
      {/* الخلفية شفافة: مشهد العرض ثلاثي الأبعاد مرسوم في Canvas اللعبة خلف النافذة */}
      <div className="absolute inset-0 bg-[#080A09]/45" onClick={onClose} />
      <div className="relative flex h-full max-h-[min(660px,calc(100%-8px))] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/[0.1] shadow-[0_24px_60px_rgba(0,0,0,0.65)] md:flex-row">
        {/* مساحة العرض ثلاثي الأبعاد: اسحب للتدوير، العجلة أو القرص للتكبير */}
        <div ref={stageRef} className="relative min-h-[210px] flex-1 cursor-grab touch-none active:cursor-grabbing" aria-label={`نموذج ثلاثي الأبعاد: ${artifact.name}`}>
          <p className="pointer-events-none absolute inset-x-0 top-3 text-center text-[11px] text-[#9E9B94]">اسحب للتدوير • مرّر أو استخدم إصبعين للتكبير</p>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2" onPointerDown={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => zoom(1 / 1.25)} title="تصغير" aria-label="تصغير" className={ctl}><Minus className="size-4" /></button>
            <button type="button" onClick={toggleAuto} title={auto ? 'إيقاف الدوران التلقائي' : 'تشغيل الدوران التلقائي'} aria-label={auto ? 'إيقاف الدوران التلقائي' : 'تشغيل الدوران التلقائي'} className={`${ctl} ${auto ? 'border-[#2D8F8A]/60 text-[#2D8F8A]' : ''}`}>{auto ? <Pause className="size-4" /> : <RotateCw className="size-4" />}</button>
            <button type="button" onClick={reset} title="إعادة ضبط الزاوية" aria-label="إعادة ضبط العرض" className={ctl}><RotateCcw className="size-4" /></button>
            <button type="button" onClick={() => zoom(1.25)} title="تكبير" aria-label="تكبير" className={ctl}><Plus className="size-4" /></button>
          </div>
          {adding && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="size-40 rounded-full border-2 border-[#D9BC8E]" style={{ animation: 'athari-ring .9s ease-out forwards' }} />
              <div className="absolute size-40 rounded-full border border-[#2D8F8A]" style={{ animation: 'athari-ring .9s .15s ease-out forwards' }} />
              <p className={`${display.className} absolute text-3xl text-[#D9BC8E]`} style={{ animation: 'athari-in .3s ease-out' }}>اكتشاف جديد</p>
            </div>
          )}
        </div>

        <div className="flex max-h-[50%] w-full shrink-0 flex-col gap-3 overflow-y-auto border-t border-white/[0.09] bg-[#111412]/94 p-4 backdrop-blur-md sm:p-5 md:max-h-none md:w-84 md:overflow-hidden md:border-r md:border-t-0">
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-[#2D8F8A]/35 bg-[#2D8F8A]/10 px-2.5 py-0.5 text-[11px] text-[#8AC8C4]">{WORLDS[artifact.world].name}</span>
            <button type="button" onClick={onClose} title="إغلاق (Esc)" aria-label="إغلاق" className="cursor-pointer rounded-full p-1.5 text-[#9E9B94] transition-colors hover:bg-white/[0.08] hover:text-[#EAE4DA]">
              <X className="size-4" />
            </button>
          </div>
          <div>
            <p className="text-[11px] text-[#C29E68]">{artifact.type}</p>
            <h2 className={`${display.className} mt-1 text-2xl leading-snug text-[#EAE4DA] md:text-3xl`}>{artifact.name}</h2>
          </div>
          <div className="shrink-0 space-y-3 md:min-h-0 md:shrink md:flex-1 md:overflow-y-auto md:pe-1">
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-[#9E9B94]">{artifact.story}</p>
            <dl className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg border border-white/[0.06] bg-[#181C1A]/80 p-2"><dt className="text-[#9E9B94]">الحقبة</dt><dd className="mt-0.5 text-[#EAE4DA]">{artifact.period}</dd></div>
              <div className="rounded-lg border border-white/[0.06] bg-[#181C1A]/80 p-2"><dt className="text-[#9E9B94]">المادة</dt><dd className="mt-0.5 text-[#EAE4DA]">{artifact.material}</dd></div>
              {artifact.dims && (
                <div className="col-span-2 rounded-lg border border-white/[0.06] bg-[#181C1A]/80 p-2"><dt className="text-[#9E9B94]">الأبعاد</dt><dd className="mt-0.5 text-[#EAE4DA]">{artifact.dims}</dd></div>
              )}
              <div className="col-span-2 rounded-lg border border-white/[0.06] bg-[#181C1A]/80 p-2"><dt className="text-[#9E9B94]">مكان العرض</dt><dd className="mt-0.5 text-[#EAE4DA]">{artifact.location}</dd></div>
            </dl>
          </div>

          <div className="shrink-0 rounded-xl border border-white/[0.09] bg-[#181C1A]/80 p-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={audio.onToggle}
                aria-label={audio.state.playing ? 'إيقاف السرد مؤقتًا' : 'تشغيل السرد'}
                title={audio.state.playing ? 'إيقاف مؤقت (Space)' : 'تشغيل السرد (Space)'}
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#2D8F8A] text-[#080A09] transition-colors hover:bg-[#38A39D]"
              >
                {audio.state.playing ? <Pause className="size-4" /> : <Play className="size-4" />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[11px] text-[#EAE4DA]/85">السرد الصوتي — قصة القطعة</p>
                  {muted && !audio.state.playing && (
                    <span className="shrink-0 text-[10px] text-[#D9BC8E]">مكتوم</span>
                  )}
                </div>
                <div
                  dir="ltr"
                  role="slider"
                  tabIndex={0}
                  aria-label="تقدّم السرد الصوتي"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(audio.state.duration || 0)}
                  aria-valuenow={Math.round(audio.state.current || 0)}
                  className="mt-1.5 h-2 cursor-pointer overflow-hidden rounded-full bg-white/[0.1]"
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect()
                    audio.onSeek((e.clientX - r.left) / r.width)
                  }}
                >
                  <div className="h-full rounded-full bg-[#2D8F8A] transition-[width] duration-150" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px] tabular-nums text-[#9E9B94]">
                  <span>{fmtTime(audio.state.current)} / {fmtTime(audio.state.duration)}</span>
                  <button
                    type="button"
                    onClick={audio.onReplay}
                    title="إعادة تشغيل السرد"
                    aria-label="إعادة تشغيل السرد"
                    className="inline-flex cursor-pointer items-center gap-1 text-[#9E9B94] transition-colors hover:text-[#D9BC8E]"
                  >
                    <RotateCcw className="size-3" />
                    إعادة
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 pt-1">
            {mode === 'discover' ? (
              <button type="button" onClick={add} disabled={adding} className="w-full cursor-pointer rounded-xl bg-[#D9BC8E] py-3 text-sm font-semibold text-[#080A09] transition-colors hover:bg-[#C29E68] disabled:cursor-not-allowed disabled:opacity-65">
                أضف إلى مجموعتي
              </button>
            ) : (
              <button type="button" onClick={onClose} className="w-full cursor-pointer rounded-xl border border-white/[0.12] py-3 text-sm text-[#EAE4DA] transition-colors hover:bg-white/[0.06]">
                العودة إلى المجموعة
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── THUMBNAILS ───────────────────────── */

function BakeStep({ index, onCapture }) {
  const gl = useThree((s) => s.gl)
  const camera = useThree((s) => s.camera)
  const g = useRef()
  const frames = useRef(0)
  const last = useRef(-1)
  useLayoutEffect(() => {
    const o = g.current
    if (!o) return
    o.position.set(0, 0, 0)
    o.updateWorldMatrix(true, true)
    const box = new THREE.Box3().setFromObject(o)
    const c = box.getCenter(new THREE.Vector3())
    const r = box.getBoundingSphere(new THREE.Sphere()).radius
    o.position.set(-c.x, -c.y, -c.z)
    const d = (r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))) * 0.95
    camera.position.set(0, d * 0.22, d * 0.975)
    camera.lookAt(0, 0, 0)
    camera.near = d / 50
    camera.far = d * 4
    camera.updateProjectionMatrix()
  }, [index, camera])
  useFrame(() => {
    if (last.current !== index) { last.current = index; frames.current = 0 }
    frames.current++
    if (frames.current === 4) {
      try {
        onCapture(gl.domElement.toDataURL('image/png'))
      } catch {
        onCapture(null)
      }
    }
  })
  const a = ARTIFACTS[index]
  return a ? (
    <group ref={g}>
      <group rotation={[0, -0.45, 0]}>
        <ArtifactModel id={a.id} />
      </group>
    </group>
  ) : null
}

function ThumbnailBaker({ onThumb, onDone }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (i >= ARTIFACTS.length) onDone()
  }, [i, onDone])
  if (i >= ARTIFACTS.length) return null
  return (
    <div aria-hidden="true" style={{ position: 'fixed', left: -10000, top: 0, width: 160, height: 160, pointerEvents: 'none' }}>
      <Canvas dpr={1.5} gl={{ preserveDrawingBuffer: true, alpha: true, antialias: true }} camera={{ position: [0, 0.25, 3.5], fov: 34 }}>
        <StudioLights />
        <BakeStep
          index={i}
          onCapture={(url) => {
            if (url) onThumb(ARTIFACTS[i].id, url)
            setI((prev) => prev + 1)
          }}
        />
      </Canvas>
    </div>
  )
}

/* ───────────────────────── HUD PIECES ───────────────────────── */

function AthariLogo() {
  return (
    <div className="flex items-center gap-2">
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
        <path d="M12 3 L21 20 H3 Z" fill="none" stroke={C.gold} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="12" cy="14" r="2.2" fill={C.turquoise} />
      </svg>
      <span className={`${display.className} hidden text-lg leading-none text-[#EAE4DA] sm:inline`}>أثري</span>
    </div>
  )
}

function TopBar({
  worldName,
  count,
  total,
  counterRef,
  pulse,
  muted,
  isFullscreen,
  canFullscreen,
  onToggleMute,
  onToggleFullscreen,
  onHelp,
  onCollection,
  onPause,
}) {
  const iconBtn = 'flex size-8 cursor-pointer items-center justify-center rounded-full text-[#EAE4DA] transition-colors hover:bg-white/[0.08] hover:text-[#D9BC8E]'
  return (
    <div className="pointer-events-none absolute inset-x-0 top-3 z-30 flex justify-center px-2">
      <div className="pointer-events-auto flex h-11 max-w-[calc(100vw-16px)] items-center gap-1 rounded-full border border-white/[0.1] bg-[#111412]/90 py-1 pe-1.5 ps-3 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <AthariLogo />
        <span className="mx-1.5 hidden h-4 w-px bg-white/[0.1] sm:block" />
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-[#9E9B94]">
          <MapPin className="size-3.5 shrink-0 text-[#2D8F8A]" />
          <span className="max-w-28 truncate text-[#EAE4DA] sm:max-w-44">{worldName}</span>
        </span>
        <span className="mx-1.5 h-4 w-px bg-white/[0.1]" />
        <button
          type="button"
          onClick={onCollection}
          ref={counterRef}
          key={pulse}
          title="مجموعتي الأثرية (C)"
          className="flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-xs tabular-nums text-[#EAE4DA] transition-colors hover:bg-white/[0.07]"
          style={pulse ? { animation: 'athari-pulse .7s ease-out' } : undefined}
          aria-label={`القطع المكتشفة ${count} من ${total}`}
        >
          <Gem className="size-3.5 text-[#C29E68]" />
          <span>{count}</span>
          <span className="text-[#9E9B94]">/{total}</span>
        </button>
        <span className="mx-0.5 h-4 w-px bg-white/[0.1]" />
        <button
          type="button"
          onClick={onCollection}
          title="مجموعتي (C)"
          aria-label="مجموعتي"
          className="flex size-8 cursor-pointer items-center justify-center rounded-full text-[#D9BC8E] transition-colors hover:bg-white/[0.08]"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M4 20V10a8 8 0 0 1 16 0v10" /><path d="M4 20h16" /><path d="M12 8v6" /><path d="M9.5 11h5" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          className={`${iconBtn} ${muted ? 'text-[#9E9B94]' : ''}`}
        >
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </button>
        {canFullscreen && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'إنهاء ملء الشاشة (F)' : 'ملء الشاشة (F)'}
            aria-label={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
            className={`${iconBtn} hidden sm:flex`}
          >
            {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>
        )}
        <button
          type="button"
          onClick={onHelp}
          title="إرشادات التحكم"
          aria-label="إرشادات التحكم"
          className={`${iconBtn} hidden sm:flex`}
        >
          <HelpCircle className="size-4" />
        </button>
        <button
          type="button"
          onClick={onPause}
          title="القائمة والإيقاف المؤقت (Esc)"
          aria-label="إيقاف مؤقت"
          className={iconBtn}
        >
          <Pause className="size-4" />
        </button>
      </div>
    </div>
  )
}

function Toasts({ items }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-16 z-50 flex flex-col items-center gap-2 px-3" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className="flex max-w-sm items-center gap-3 rounded-xl border border-white/[0.1] bg-[#111412]/94 px-4 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.5)] backdrop-blur-md" style={{ animation: 'athari-in .3s ease-out' }}>
          {t.tone === 'ach' ? <Trophy className="size-4 shrink-0 text-[#D9BC8E]" /> : <span className="size-2 shrink-0 rounded-full" style={{ background: t.tone === 'turq' ? C.turquoise : C.champagne }} />}
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#EAE4DA]">{t.title}</p>
            {t.sub && <p className="truncate text-[11px] text-[#9E9B94]">{t.sub}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}

function Joystick({ joyRef }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const st = useRef(null)
  const R = 44
  const move = (e) => {
    if (!st.current || e.pointerId !== st.current.id) return
    let dx = e.clientX - st.current.cx, dy = e.clientY - st.current.cy
    const l = Math.hypot(dx, dy)
    if (l > R) { dx = (dx / l) * R; dy = (dy / l) * R }
    setKnob({ x: dx, y: dy })
    joyRef.current = { x: dx / R, y: dy / R }
  }
  const up = () => { st.current = null; setKnob({ x: 0, y: 0 }); joyRef.current = { x: 0, y: 0 } }
  return (
    <div
      className="absolute bottom-6 left-6 z-20 flex size-28 touch-none items-center justify-center rounded-full border border-white/[0.15] bg-[#111412]/65 backdrop-blur-sm"
      onPointerDown={(e) => {
        e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
        const r = e.currentTarget.getBoundingClientRect()
        st.current = { id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }
        move(e)
      }}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      aria-hidden="true"
    >
      <div className="size-12 rounded-full border border-[#C29E68]/50 bg-[#C29E68]/25" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  )
}

function CollectionPanel({ save, thumbs, onClose, onInspect }) {
  const [filter, setFilter] = useState('all')
  const set = new Set(save.collected.map((c) => c.id))
  const pct = Math.round((set.size / ARTIFACTS.length) * 100)
  const recent = [...save.collected].sort((a, b) => b.at - a.at).slice(0, 4)
  const list = ARTIFACTS.filter((a) => filter === 'all' || a.world === filter)
  const worldColor = (w) => (w === 'palace' ? C.gold : C.turquoise)
  return (
    <>
      <div className="absolute inset-0 z-30 bg-[#080A09]/50 backdrop-blur-[2px]" onClick={onClose} />
      <aside role="dialog" aria-label="مجموعتي الأثرية" className="absolute bottom-3 right-3 top-16 z-40 flex w-[min(390px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111412]/94 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl" style={{ animation: 'athari-panel .3s ease-out' }}>
        <div className="flex items-center justify-between border-b border-white/[0.09] px-4 py-3">
          <h2 className={`${display.className} text-xl text-[#EAE4DA]`}>مجموعتي الأثرية</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="cursor-pointer rounded-full p-1.5 text-[#9E9B94] transition-colors hover:bg-white/[0.08] hover:text-[#EAE4DA]"><X className="size-4" /></button>
        </div>
        <div className="flex items-center gap-3 px-4 pt-3">
          <span className="text-2xl font-semibold tabular-nums text-[#D9BC8E]">{pct}%</span>
          <div className="flex-1">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.09]">
              <div className="h-full rounded-full bg-[#C29E68] transition-[width] duration-300" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-[#9E9B94]">
              <span>{set.size} من {ARTIFACTS.length} قطعة</span>
              <span className="text-[#C29E68]">الخراطيش السرية: {save.secrets.length}/{CARTOUCHES.length}</span>
            </div>
          </div>
        </div>
        {recent.length > 0 && (
          <div className="px-4 pt-3">
            <p className="mb-1.5 text-[11px] text-[#9E9B94]">آخر الاكتشافات</p>
            <div className="flex gap-2">
              {recent.map((c) => (
                <button type="button" key={c.id} onClick={() => onInspect(c.id)} title={ART[c.id].name} aria-label={ART[c.id].name} className="size-12 cursor-pointer overflow-hidden rounded-lg border border-white/[0.1] bg-[#181C1A] transition-colors hover:border-[#C29E68]/60">
                  {thumbs[c.id] ? (
                    <img src={thumbs[c.id]} alt="" className="size-full object-contain" />
                  ) : (
                    <span className="flex size-full items-center justify-center text-xs text-[#D9BC8E]">
                      <Gem className="size-4" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex gap-1.5 overflow-x-auto px-4 py-3 [scrollbar-width:none]">
          {[{ id: 'all', name: 'الكل' }, ...WORLD_ORDER.map((w) => ({ id: w, name: WORLDS[w].name }))].map((c) => (
            <button type="button" key={c.id} onClick={() => setFilter(c.id)} className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] transition-colors ${filter === c.id ? 'border-[#D9BC8E] bg-[#D9BC8E] font-medium text-[#080A09]' : 'border-white/[0.09] text-[#9E9B94] hover:text-[#EAE4DA]'}`}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="grid flex-1 grid-cols-3 content-start gap-2 overflow-y-auto px-4 pb-4">
          {list.map((a) => {
            const has = set.has(a.id)
            const wc = worldColor(a.world)
            return (
              <button
                type="button"
                key={a.id}
                disabled={!has}
                onClick={() => onInspect(a.id)}
                className="group flex flex-col items-center gap-1 rounded-xl p-1 text-center transition-colors enabled:cursor-pointer enabled:hover:bg-white/[0.04]"
                aria-label={has ? a.name : 'قطعة غير مكتشفة'}
              >
                <div className="relative flex aspect-[3/4] w-full items-end justify-center overflow-hidden rounded-t-full border border-white/[0.09] bg-[#181C1A]" style={has ? { borderColor: `${wc}45` } : undefined}>
                  {thumbs[a.id] ? (
                    <img src={thumbs[a.id]} alt="" className="size-full object-contain" style={has ? undefined : { filter: 'brightness(0)', opacity: 0.45 }} />
                  ) : (
                    <span className="mb-6 text-lg text-[#76736C]">؟</span>
                  )}
                  {has && <span className="absolute left-1.5 top-3 size-1.5 rounded-full" style={{ background: wc }} />}
                </div>
                <span className={`line-clamp-1 text-[10px] ${has ? 'text-[#EAE4DA]' : 'text-[#76736C]'}`}>{has ? a.name : WORLDS[a.world].name}</span>
              </button>
            )
          })}
        </div>
      </aside>
    </>
  )
}

function PauseMenu({ save, unlocked, worldId, initialTab = 'map', isTouch, onResume, onTravel, onReset }) {
  const [tab, setTab] = useState(initialTab)
  const [confirm, setConfirm] = useState(false)
  const set = new Set(save.collected.map((c) => c.id))
  const controlsList = isTouch
    ? [
        ['عصا التحكم', 'التحرك في القاعة'],
        ['السحب بالإصبع', 'النظر حولك'],
        ['الضغط على الأثر', 'الاكتشاف والعرض 3D'],
        ['إصبعين / عجلة', 'تكبير نموذج القطعة'],
      ]
    : [
        ['W A S D / الأسهم', 'التحرك والدوران'],
        ['السحب بالماوس', 'النظر حولك'],
        ['Shift', 'الركض'],
        ['E أو Enter', 'الاكتشاف / التفاعل'],
        ['C', 'مجموعتي الأثرية'],
        ['F', 'ملء الشاشة'],
        ['Space', 'تشغيل / إيقاف السرد'],
        ['Esc', 'القائمة / إغلاق'],
      ]

  return (
    <div role="dialog" aria-modal="true" aria-label="القائمة" className="absolute inset-0 z-40 flex items-center justify-center p-3" style={{ animation: 'athari-in .25s ease-out' }}>
      <div className="absolute inset-0 bg-[#080A09]/70 backdrop-blur-md" onClick={onResume} />
      <div className="relative w-full max-w-lg rounded-2xl border border-white/[0.1] bg-[#111412]/95 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 rounded-full bg-white/[0.05] p-1">
            {[['map', 'الخريطة'], ['ach', 'الإنجازات'], ['help', 'التحكم']].map(([id, label]) => (
              <button type="button" key={id} onClick={() => setTab(id)} className={`cursor-pointer rounded-full px-3 py-1 text-xs transition-colors ${tab === id ? 'bg-[#D9BC8E] font-medium text-[#080A09]' : 'text-[#9E9B94] hover:text-[#EAE4DA]'}`}>{label}</button>
            ))}
          </div>
          <button type="button" onClick={onResume} className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#EAE4DA] px-3.5 py-1.5 text-xs font-medium text-[#080A09] transition-colors hover:bg-white">
            <Play className="size-3.5" /> استئناف
          </button>
        </div>

        {tab === 'map' && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {WORLD_ORDER.map((w, i) => {
              const W = WORLDS[w]
              const total = ARTIFACTS.filter((a) => a.world === w).length
              const got = ARTIFACTS.filter((a) => a.world === w && set.has(a.id)).length
              const pct = Math.round((got / total) * 100)
              const here = w === worldId
              return (
                <div key={w} className={`flex flex-col gap-2 rounded-xl border p-3.5 ${here ? 'border-[#2D8F8A]/45 bg-[#2D8F8A]/[0.07]' : 'border-white/[0.09] bg-[#181C1A]/60'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] tabular-nums text-[#9E9B94]">0{i + 1}</span>
                    <span className="text-[11px] tabular-nums text-[#C29E68]">{got}/{total}</span>
                  </div>
                  <span className={`${display.className} text-lg leading-tight text-[#EAE4DA]`}>{W.name}</span>
                  <div className="h-1 overflow-hidden rounded-full bg-white/[0.09]">
                    <div className="h-full rounded-full bg-[#C29E68]" style={{ width: `${pct}%` }} />
                  </div>
                  {unlocked[w] ? (
                    <button type="button" disabled={here} onClick={() => onTravel(w)} className="mt-1 rounded-lg border border-white/[0.12] py-1.5 text-[11px] text-[#EAE4DA] transition-colors enabled:cursor-pointer enabled:hover:border-[#C29E68]/50 enabled:hover:bg-white/[0.06] disabled:border-transparent disabled:text-[#2D8F8A]">
                      {here ? 'أنت هنا الآن' : 'انتقل إلى هذا العالم'}
                    </button>
                  ) : (
                    <span className="mt-1 flex items-center gap-1.5 text-[10px] leading-tight text-[#9E9B94]">
                      <Lock className="size-3 shrink-0 text-[#C29E68]" /> اكتشف {W.unlock.count} قطع في {WORLDS[W.unlock.world].name}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {tab === 'ach' && (
          <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ACHIEVEMENTS.map((a) => {
              const has = save.achievements.includes(a.id)
              return (
                <li key={a.id} className={`flex items-center gap-2.5 rounded-xl border p-2.5 ${has ? 'border-[#C29E68]/35 bg-[#C29E68]/[0.05]' : 'border-white/[0.09] opacity-60'}`}>
                  <Trophy className={`size-4 shrink-0 ${has ? 'text-[#D9BC8E]' : 'text-[#76736C]'}`} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#EAE4DA]">{a.name}</p>
                    <p className="text-[10px] text-[#9E9B94]">{a.desc}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        {tab === 'help' && (
          <dl className="mt-4 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            {controlsList.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#181C1A]/80 px-3 py-2">
                <dt className="text-[#9E9B94]">{v}</dt>
                <dd><kbd className="rounded border border-white/[0.12] bg-[#080A09] px-1.5 py-0.5 font-mono text-[10px] text-[#EAE4DA]">{k}</kbd></dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.09] pt-3">
          <button
            type="button"
            onClick={() => { if (confirm) { onReset(); setConfirm(false) } else setConfirm(true) }}
            className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#9E9B94] transition-colors hover:text-[#EAE4DA]"
          >
            <RotateCcw className="size-3" /> {confirm ? 'اضغط مجدداً لتأكيد إعادة التقدم' : 'إعادة التقدم'}
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[11px] text-[#C29E68] transition-colors hover:text-[#D9BC8E]"
          >
            <Home className="size-3.5" />
            العودة إلى الرئيسية
          </Link>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── MAIN ───────────────────────── */

export default function AthariExperience({ locale = 'ar' }) {
  const [mounted, setMounted] = useState(false)
  const [webglSupported, setWebglSupported] = useState(true)
  const [contextLost, setContextLost] = useState(false)
  const [phase, setPhase] = useState('intro')
  const [save, setSave] = useState(DEFAULT_SAVE)
  const [worldId, setWorldId] = useState('palace')
  const [near, setNear] = useState(null)
  const [inspect, setInspect] = useState(null)
  const [panel, setPanel] = useState(false)
  const [paused, setPaused] = useState(false)
  const [pauseTab, setPauseTab] = useState('map')
  const [fade, setFade] = useState(null)
  const [toasts, setToasts] = useState([])
  const [thumbs, setThumbs] = useState({})
  const [baking, setBaking] = useState(true)
  const [flyer, setFlyer] = useState(null)
  const [pulse, setPulse] = useState(0)
  const [isTouch, setIsTouch] = useState(false)
  const [hint, setHint] = useState(false)
  const [muted, setMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [canFullscreen, setCanFullscreen] = useState(false)
  const [audioState, setAudioState] = useState({ id: null, playing: false, current: 0, duration: 0 })

  const stageContainerRef = useRef(null)
  const keysRef = useRef({})
  const lookRef = useRef({ yaw: -Math.PI / 2, pitch: 0 })
  const joyRef = useRef({ x: 0, y: 0 })
  const posRef = useRef({ x: -12, z: 0 })
  const dragRef = useRef(null)
  const stageRef = useRef(null)
  const inspectCtrl = useRef(makeInspectCtrl())
  const counterRef = useRef(null)
  const secretGuard = useRef(new Set())
  const toastId = useRef(0)
  const audioRef = useRef(null)
  const mutedRef = useRef(false)
  const timersRef = useRef(new Set())

  const schedule = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id)
      fn()
    }, ms)
    timersRef.current.add(id)
    return id
  }, [])

  // تنظيف كل المؤقتات ومؤشر الماوس عند الخروج من الصفحة
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id))
      timersRef.current.clear()
      document.body.style.cursor = ''
    }
  }, [])

  // كل قطعة تُفتح تبدأ بزاوية عرض افتراضية
  useLayoutEffect(() => {
    if (inspect) Object.assign(inspectCtrl.current, makeInspectCtrl(inspect.id))
  }, [inspect?.id])

  /* ── السرد الصوتي: عنصر Audio واحد ── */
  useEffect(() => {
    const a = new Audio()
    a.preload = 'auto'
    const onTime = () => setAudioState((s) => ({ ...s, current: a.currentTime, duration: a.duration || 0 }))
    const onLoaded = () => setAudioState((s) => ({ ...s, duration: a.duration || 0 }))
    const onEnd = () => setAudioState((s) => ({ ...s, playing: false, current: 0 }))
    const onError = () => setAudioState((s) => ({ ...s, playing: false }))
    a.addEventListener('timeupdate', onTime)
    a.addEventListener('loadedmetadata', onLoaded)
    a.addEventListener('ended', onEnd)
    a.addEventListener('error', onError)
    audioRef.current = a
    return () => {
      a.pause()
      a.removeAttribute('src')
      a.load()
      a.removeEventListener('timeupdate', onTime)
      a.removeEventListener('loadedmetadata', onLoaded)
      a.removeEventListener('ended', onEnd)
      a.removeEventListener('error', onError)
    }
  }, [])

  const stopNarration = useCallback(() => {
    const a = audioRef.current
    if (a) { a.pause(); a.currentTime = 0 }
    setAudioState({ id: null, playing: false, current: 0, duration: 0 })
  }, [])

  const playNarration = useCallback((art, forcePlay = false) => {
    const a = audioRef.current
    if (!a || !art?.audio) return
    a.pause()
    a.src = `/audio/athari/${art.audio}`
    a.load()
    setAudioState({ id: art.id, playing: false, current: 0, duration: 0 })
    if (mutedRef.current && !forcePlay) return
    a.play().then(() => setAudioState((s) => ({ ...s, id: art.id, playing: true }))).catch(() => {})
  }, [])

  const toggleNarration = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    if (a.paused) {
      if (mutedRef.current) {
        mutedRef.current = false
        setMuted(false)
        try { localStorage.setItem(MUTE_KEY, '0') } catch {}
      }
      a.play().then(() => setAudioState((s) => ({ ...s, playing: true }))).catch(() => {})
    } else {
      a.pause()
      setAudioState((s) => ({ ...s, playing: false }))
    }
  }, [])

  const replayNarration = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    if (mutedRef.current) {
      mutedRef.current = false
      setMuted(false)
      try { localStorage.setItem(MUTE_KEY, '0') } catch {}
    }
    a.currentTime = 0
    a.play().then(() => setAudioState((s) => ({ ...s, current: 0, playing: true }))).catch(() => {})
  }, [])

  const seekNarration = useCallback((frac) => {
    const a = audioRef.current
    if (!a || !a.duration) return
    a.currentTime = Math.min(Math.max(frac, 0), 1) * a.duration
    setAudioState((s) => ({ ...s, current: a.currentTime }))
  }, [])

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current
    mutedRef.current = next
    setMuted(next)
    try { localStorage.setItem(MUTE_KEY, next ? '1' : '0') } catch {}
    const a = audioRef.current
    if (a) {
      if (next && !a.paused) {
        a.pause()
        setAudioState((s) => ({ ...s, playing: false }))
      }
    }
  }, [])

  /* فتح نافذة قطعة يشغّل سردها تلقائيًا؛ إغلاقها يوقفه */
  useEffect(() => {
    if (inspect) playNarration(ART[inspect.id])
    else stopNarration()
  }, [inspect, playNarration, stopNarration])

  /* دعم ملء الشاشة */
  useEffect(() => {
    setCanFullscreen(Boolean(document.fullscreenEnabled))
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = useCallback(() => {
    const el = stageContainerRef.current
    if (!el || !document.fullscreenEnabled) return
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {})
    } else {
      el.requestFullscreen?.().catch(() => {})
    }
  }, [])

  useEffect(() => {
    setWebglSupported(supportsWebGL())
    let loaded = DEFAULT_SAVE
    try {
      const savedMute = localStorage.getItem(MUTE_KEY) === '1'
      mutedRef.current = savedMute
      setMuted(savedMute)

      const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')
      if (raw) {
        loaded = {
          collected: (raw.collected || []).filter((c) => ART[c.id]),
          secrets: (raw.secrets || []).filter((s) => CARTOUCHES.includes(s)),
          achievements: (raw.achievements || []).filter((a) => ACH[a]),
          visited: raw.visited || ['palace'],
          world: WORLDS[raw.world] ? raw.world : 'palace',
        }
      }
    } catch {}
    const set = new Set(loaded.collected.map((c) => c.id))
    if (!unlockedWorlds(set)[loaded.world]) loaded.world = 'palace'
    loaded.secrets.forEach((s) => secretGuard.current.add(s))
    setSave(loaded)
    setWorldId(loaded.world)
    const sp = WORLDS[loaded.world].spawn
    posRef.current = { x: sp[0], z: sp[1] }
    lookRef.current = { yaw: -Math.PI / 2, pitch: 0 }
    setIsTouch(window.matchMedia('(pointer: coarse)').matches)
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(save))
      } catch {}
    }
  }, [save, mounted])

  const collectedSet = useMemo(() => new Set(save.collected.map((c) => c.id)), [save.collected])
  const unlocked = useMemo(() => unlockedWorlds(collectedSet), [collectedSet])
  const W = WORLDS[worldId]

  const colliders = useMemo(() => [
    ...W.walls.map((w) => ({ x: w[0], z: w[1], w: w[2], d: w[3] })),
    ...W.cols,
    ...W.extras,
  ], [W])

  const targets = useMemo(() => {
    const list = ARTIFACTS.filter((a) => a.world === worldId && !collectedSet.has(a.id)).map((a) => ({ key: `a:${a.id}`, x: a.pos[0], z: a.pos[2], r: 2.3 }))
    list.push({ key: 'gate', x: W.gate.pos[0], z: W.gate.pos[2], r: 2.8 })
    W.cartouches.filter((c) => !save.secrets.includes(c.id)).forEach((c) => list.push({ type: 'secret', id: c.id, x: c.pos[0], z: c.pos[1] }))
    return list
  }, [worldId, collectedSet, save.secrets, W])

  const pushToast = useCallback((t, delay = 0) => {
    schedule(() => {
      const id = ++toastId.current
      setToasts((list) => [...list.slice(-2), { ...t, id }])
      schedule(() => setToasts((list) => list.filter((x) => x.id !== id)), 3600)
    }, delay)
  }, [schedule])

  const overlayOpen = !!inspect || paused || panel
  const frozen = paused
  const playing = phase === 'play' && !overlayOpen && !fade

  const travel = (to) => {
    if (!unlocked[to] || fade) return
    const firstVisit = !save.visited.includes(to)
    stopNarration()
    setPaused(false)
    setPanel(false)
    setNear(null)
    setFade(WORLDS[to].name)
    schedule(() => {
      setWorldId(to)
      const sp = WORLDS[to].spawn
      posRef.current = { x: sp[0], z: sp[1] }
      lookRef.current = { yaw: -Math.PI / 2, pitch: 0 }
      setSave((s) => ({ ...s, world: to, visited: s.visited.includes(to) ? s.visited : [...s.visited, to] }))
    }, 700)
    schedule(() => {
      setFade(null)
      if (firstVisit) {
        pushToast({ title: 'عالم جديد مستكشف', sub: WORLDS[to].name, tone: 'turq' })
        if (to === 'museum') pushToast({ title: 'المتحف مظلم…', sub: 'دوّر على التوهج التركوازي', tone: 'turq' }, 900)
      }
    }, 1800)
  }

  const interact = (key = near) => {
    if (!key) return
    if (key.startsWith('a:')) setInspect({ id: key.slice(2), mode: 'discover' })
    else if (key === 'gate') {
      const to = W.gate.to
      if (unlocked[to]) travel(to)
      else pushToast({ title: 'البوابة مغلقة', sub: `اكتشف ${WORLDS[to].unlock.count} قطع في ${WORLDS[WORLDS[to].unlock.world].name}` })
    }
  }

  const pick = (id, distance) => {
    if (!playing) return
    if (distance > 5.5) pushToast({ title: 'اقترب أكثر', sub: 'شيء ما يلمع هناك…' })
    else setInspect({ id, mode: 'discover' })
  }

  const launchFlyer = (id) => {
    const r = counterRef.current?.getBoundingClientRect()
    if (!r) return
    setFlyer({ id, tx: r.left + r.width / 2 - window.innerWidth / 2, ty: r.top + r.height / 2 - window.innerHeight / 2, key: Date.now() })
    schedule(() => { setFlyer(null); setPulse((p) => p + 1) }, 900)
  }

  const collect = (id) => {
    if (collectedSet.has(id)) return
    const a = ART[id]
    const next = { ...save, collected: [...save.collected, { id, at: Date.now() }] }
    const nextSet = new Set(next.collected.map((c) => c.id))
    const newAch = ACHIEVEMENTS.filter((x) => !save.achievements.includes(x.id) && x.check(next, nextSet)).map((x) => x.id)
    next.achievements = [...save.achievements, ...newAch]
    setSave(next)
    setInspect(null)
    launchFlyer(id)
    let delay = 0
    pushToast({ title: 'أُضيفت إلى مجموعتك', sub: a.name })
    const nu = unlockedWorlds(nextSet)
    WORLD_ORDER.forEach((w) => {
      if (!unlocked[w] && nu[w]) {
        pushToast({ title: 'عالم جديد مفتوح', sub: `${WORLDS[w].name} — البوابة بانتظارك`, tone: 'turq' }, (delay += 900))
      }
    })
    newAch.forEach((aid) => pushToast({ title: `إنجاز: ${ACH[aid].name}`, sub: ACH[aid].desc, tone: 'ach' }, (delay += 900)))
  }

  const findSecret = (cid) => {
    if (secretGuard.current.has(cid)) return
    secretGuard.current.add(cid)
    setSave((s) => {
      const next = { ...s, secrets: [...s.secrets, cid] }
      const set = new Set(next.collected.map((c) => c.id))
      const newAch = ACHIEVEMENTS.filter((x) => !s.achievements.includes(x.id) && x.check(next, set)).map((x) => x.id)
      newAch.forEach((aid, i) => pushToast({ title: `إنجاز: ${ACH[aid].name}`, sub: ACH[aid].desc, tone: 'ach' }, 1800 + i * 900))
      return { ...next, achievements: [...s.achievements, ...newAch] }
    })
    const n = secretGuard.current.size
    pushToast({ title: `عثرت على خرطوشة ذهبية سرية (${toAr(n)} من ٣)`, sub: 'الخراطيش الذهبية تخفي أسرارًا قديمة', tone: 'turq' })
  }

  const reset = () => {
    try { localStorage.removeItem(SAVE_KEY) } catch {}
    secretGuard.current = new Set()
    stopNarration()
    setSave(DEFAULT_SAVE)
    setPaused(false)
    setWorldId('palace')
    posRef.current = { x: -12, z: 0 }
    lookRef.current = { yaw: -Math.PI / 2, pitch: 0 }
  }

  const start = () => {
    setPhase('play')
    setHint(true)
    schedule(() => setHint(false), 7500)
  }

  const openPause = (tab = 'map') => {
    keysRef.current = {}
    setPauseTab(tab)
    setPaused(true)
  }

  const handlers = useRef({})
  useEffect(() => {
    handlers.current = {
      interact,
      setPanel,
      setPaused,
      setPauseTab,
      setInspect,
      toggleFullscreen,
      toggleNarration,
      phase,
      inspect,
      panel,
      paused,
      playing,
    }
  })

  useEffect(() => {
    const down = (e) => {
      if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return
      const h = handlers.current
      if (h.phase !== 'play') return
      if (e.code === 'Escape') {
        if (h.inspect) h.setInspect(null)
        else if (h.panel) h.setPanel(false)
        else {
          h.setPauseTab('map')
          h.setPaused((p) => !p)
        }
        keysRef.current = {}
        return
      }
      if (h.inspect) {
        if (e.code === 'Space') {
          e.preventDefault()
          h.toggleNarration()
        }
        return
      }
      if (h.paused) return
      if (e.code === 'KeyC') { h.setPanel((p) => !p); keysRef.current = {}; return }
      if (e.code === 'KeyF') { h.toggleFullscreen(); return }
      if (!h.playing) return
      if (e.code === 'KeyE' || e.code === 'Enter') { h.interact(); return }
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
      keysRef.current[e.code] = true
    }
    const up = (e) => { keysRef.current[e.code] = false }
    const blur = () => { keysRef.current = {} }
    const move = (e) => {
      const d = dragRef.current
      if (!d || d.id !== e.pointerId) return
      const dx = e.clientX - d.x, dy = e.clientY - d.y
      d.x = e.clientX; d.y = e.clientY
      const sens = e.pointerType === 'touch' ? 0.006 : 0.004
      const look = lookRef.current
      look.yaw -= dx * sens
      look.pitch = THREE.MathUtils.clamp(look.pitch - dy * sens, -1.1, 1.1)
    }
    const release = (e) => { if (dragRef.current?.id === e.pointerId) dragRef.current = null }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  }, [])

  const nearArtifact = near?.startsWith('a:') ? ART[near.slice(2)] : null
  const nextWorld = WORLDS[W.gate.to]
  const hasProgress = save.collected.length > 0

  const webglFallback = (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-full border border-white/[0.1] bg-[#111412] text-[#D9BC8E]">
        <AlertTriangle className="size-7" />
      </div>
      <h2 className={`${display.className} text-3xl text-[#EAE4DA]`}>تعذّر تشغيل العرض ثلاثي الأبعاد</h2>
      <p className="max-w-md text-sm leading-relaxed text-[#9E9B94]">
        يبدو أن المتصفح أو الجهاز الحالي لا يدعم WebGL أو تم إيقاف التسريع الرسومي. جرّب تحديث الصفحة أو استخدام متصفح حديث مثل Chrome أو Edge.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="cursor-pointer rounded-full bg-[#D9BC8E] px-6 py-2.5 text-xs font-semibold text-[#080A09] transition-colors hover:bg-[#C29E68]"
        >
          إعادة المحاولة
        </button>
        <Link
          href="/"
          className="rounded-full border border-white/[0.14] px-6 py-2.5 text-xs text-[#EAE4DA] transition-colors hover:border-[#C29E68]/60 hover:text-[#D9BC8E]"
        >
          العودة للرئيسية
        </Link>
      </div>
    </div>
  )

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#080A09] pt-16 md:pt-20">
      <main
        ref={stageContainerRef}
        dir="rtl"
        className={`${ui.className} relative min-h-0 flex-1 w-full select-none overflow-hidden bg-[#080A09] text-[#EAE4DA]`}
      >
        <style>{`
          @keyframes athari-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
          @keyframes athari-panel { from { opacity: 0; transform: translateX(24px) } to { opacity: 1; transform: none } }
          @keyframes athari-ring { from { transform: scale(.3); opacity: .9 } to { transform: scale(2.6); opacity: 0 } }
          @keyframes athari-pulse { 0% { transform: scale(1) } 40% { transform: scale(1.2); color: #D9BC8E } 100% { transform: scale(1) } }
          @keyframes athari-fly { 0% { transform: translate(-50%,-50%) scale(1); opacity: 1 } 85% { opacity: 1 } 100% { transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(.12); opacity: .2 } }
          @keyframes athari-fade { 0% { opacity: 0 } 35% { opacity: 1 } 65% { opacity: 1 } 100% { opacity: 0 } }
        `}</style>

        {!webglSupported || contextLost ? (
          webglFallback
        ) : (
          <SceneErrorBoundary fallback={webglFallback}>
            {mounted && (
              <div
                className="absolute inset-0 touch-none"
                style={{ cursor: playing ? 'grab' : 'default' }}
                onPointerDown={(e) => {
                  if (!playing || e.target.tagName !== 'CANVAS') return
                  dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
                }}
              >
                <Canvas
                  shadows
                  dpr={[1, 1.75]}
                  frameloop={frozen ? 'never' : 'always'}
                  camera={{ fov: 62, near: 0.05, far: 220, position: [0, 2.6, 10] }}
                  gl={{ antialias: true, powerPreference: 'high-performance' }}
                  onCreated={({ gl }) => {
                    const canvas = gl.domElement
                    canvas.addEventListener('webglcontextlost', (e) => {
                      e.preventDefault()
                      setContextLost(true)
                    })
                    canvas.addEventListener('webglcontextrestored', () => {
                      setContextLost(false)
                    })
                  }}
                >
                  <World
                    key={worldId}
                    id={worldId}
                    collected={collectedSet}
                    secrets={save.secrets}
                    gateUnlocked={unlocked[W.gate.to]}
                    onPick={pick}
                  />
                  {inspect && <InspectStage key={inspect.id} id={inspect.id} rectRef={stageRef} ctrl={inspectCtrl} />}
                  <Player
                    intro={phase === 'intro'}
                    active={playing}
                    posRef={posRef}
                    lookRef={lookRef}
                    keysRef={keysRef}
                    joyRef={joyRef}
                    colliders={colliders}
                    targets={targets}
                    onNear={setNear}
                    onSecret={findSecret}
                    lantern={worldId === 'museum' ? 5 : 1.5}
                  />
                </Canvas>
              </div>
            )}

            {mounted && baking && (
              <ThumbnailBaker
                onThumb={(id, url) => setThumbs((t) => ({ ...t, [id]: url }))}
                onDone={() => setBaking(false)}
              />
            )}
          </SceneErrorBoundary>
        )}

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(8,10,9,0.68)_100%)]" />

        {phase === 'intro' && webglSupported && !contextLost && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-end bg-gradient-to-t from-[#080A09] via-[#080A09]/55 to-transparent px-4 pb-[7vh] text-center sm:pb-[10vh]" style={{ animation: 'athari-in .75s ease-out' }}>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111412]/88 px-3.5 py-1 text-[11px] text-[#EAE4DA] backdrop-blur-md">
              <Compass className="size-3.5 text-[#2D8F8A]" strokeWidth={1.6} />
              <span>تجربة متحفية تفاعلية ثلاثية الأبعاد</span>
            </div>

            <h1 className={`${display.className} mt-1 text-5xl leading-none text-[#EAE4DA] sm:text-6xl md:text-8xl`}>أثري</h1>
            <p className={`${display.className} mt-2.5 text-xl text-[#D9BC8E] md:text-2xl`}>الكنوز المفقودة</p>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#9E9B94] sm:text-[13px]">
              جولة ثلاثية الأبعاد في قصر الأمير محمد علي والمتحف المصري بالتحرير… تجوّل بين القاعات، اكتشف الكنوز الأثرية واستمع إلى قصصها.
            </p>

            {locale === 'en' && (
              <p dir="ltr" className="mt-2 rounded-full border border-white/[0.1] bg-[#111412]/80 px-3 py-1 text-[11px] text-[#D9BC8E]/90">
                Interactive 3D Heritage Tour · Arabic Interface & Audio Narration
              </p>
            )}

            {hasProgress && (
              <div className="mt-4 inline-flex items-center gap-3 rounded-full border border-white/[0.1] bg-[#111412]/90 px-4 py-1.5 text-xs text-[#EAE4DA] backdrop-blur-md">
                <span className="flex items-center gap-1.5 text-[#D9BC8E]">
                  <Gem className="size-3.5" />
                  {save.collected.length} / {ARTIFACTS.length} قطعة
                </span>
                <span className="h-3 w-px bg-white/[0.12]" />
                <span className="flex items-center gap-1 text-[#9E9B94]">
                  <Compass className="size-3.5 text-[#2D8F8A]" />
                  {W.name}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={start}
              disabled={!mounted}
              className="mt-6 inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#D9BC8E] px-9 py-3.5 text-sm font-semibold text-[#080A09] shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-[background-color,transform] duration-200 hover:bg-[#C29E68] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="size-4 fill-current" />
              <span>{hasProgress ? 'استكمل المغامرة' : 'ابدأ المغامرة'}</span>
            </button>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-[#9E9B94]">
              <span className="inline-flex items-center gap-1.5 text-[#EAE4DA]/80">
                <Headphones className="size-3.5 text-[#2D8F8A]" />
                يُفضَّل اللعب بسماعات لسماع السرد الصوتي
              </span>
              <span className="hidden text-[#4E4337] sm:inline">•</span>
              <span className="text-[#9E9B94]">
                {isTouch ? 'عصا التحكم للتحرك · السحب للنظر' : 'WASD للتحرك · اسحب بالماوس للنظر · E للاكتشاف'}
              </span>
            </div>
          </div>
        )}

        {phase === 'play' && webglSupported && !contextLost && (
          <>
            <TopBar
              worldName={W.name}
              count={collectedSet.size}
              total={ARTIFACTS.length}
              counterRef={counterRef}
              pulse={pulse}
              muted={muted}
              isFullscreen={isFullscreen}
              canFullscreen={canFullscreen}
              onToggleMute={toggleMute}
              onToggleFullscreen={toggleFullscreen}
              onHelp={() => openPause('help')}
              onCollection={() => { keysRef.current = {}; setPanel((p) => !p) }}
              onPause={() => openPause('map')}
            />

            {playing && <div className="pointer-events-none absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EAE4DA]/55 ring-2 ring-[#080A09]/40" />}

            {playing && near && (
              <div className="pointer-events-none absolute inset-x-0 bottom-[16%] z-20 flex justify-center px-3 sm:bottom-[13%]" style={{ animation: 'athari-in .25s ease-out' }}>
                {nearArtifact && (
                  <button type="button" onClick={() => interact()} className="pointer-events-auto flex cursor-pointer items-center gap-3 rounded-full border border-white/[0.12] bg-[#111412]/90 py-2 pe-2.5 ps-5 shadow-[0_12px_30px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors hover:border-[#C29E68]/60">
                    <span className="flex flex-col items-start">
                      <span className="text-sm font-medium text-[#D9BC8E]">اكتشف الأثر</span>
                      <span className="text-[10px] text-[#9E9B94]">شيء ما يلمع هنا…</span>
                    </span>
                    {!isTouch && <kbd className="flex size-8 items-center justify-center rounded-full bg-[#D9BC8E] font-mono text-xs font-semibold text-[#080A09]">E</kbd>}
                  </button>
                )}
                {near === 'gate' && (
                  unlocked[W.gate.to] ? (
                    <button type="button" onClick={() => interact()} className="pointer-events-auto flex cursor-pointer items-center gap-3 rounded-full border border-white/[0.12] bg-[#111412]/90 py-2 pe-2.5 ps-5 shadow-[0_12px_30px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors hover:border-[#2D8F8A]/60">
                      <ArrowLeftRight className="size-4 text-[#2D8F8A]" />
                      <span className="text-sm text-[#EAE4DA]">انتقل إلى {nextWorld.name}</span>
                      {!isTouch && <kbd className="flex size-8 items-center justify-center rounded-full bg-[#2D8F8A] font-mono text-xs font-semibold text-[#080A09]">E</kbd>}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111412]/90 px-4 py-2 text-xs text-[#9E9B94] backdrop-blur-md">
                      <Lock className="size-3.5 text-[#C29E68]" />
                      مغلقة · اكتشف {nextWorld.unlock.count} قطع في {WORLDS[nextWorld.unlock.world].name}
                    </div>
                  )
                )}
              </div>
            )}

            {playing && hint && (
              <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex justify-center px-3" style={{ animation: 'athari-in .5s ease-out' }}>
                <p className="rounded-full border border-white/[0.09] bg-[#111412]/80 px-4 py-1.5 text-[11px] text-[#9E9B94] backdrop-blur-md">
                  {isTouch ? 'اسحب للنظر · استخدم عصا التحكم للتحرك · اضغط على القطع للاكتشاف' : 'اسحب بالماوس للنظر · W A S D للتحرك · E للاكتشاف · C مجموعتي · F ملء الشاشة · Esc للقائمة'}
                </p>
              </div>
            )}

            {isTouch && playing && <Joystick joyRef={joyRef} />}

            {panel && !inspect && (
              <CollectionPanel
                save={save}
                thumbs={thumbs}
                onClose={() => setPanel(false)}
                onInspect={(id) => setInspect({ id, mode: 'view' })}
              />
            )}

            {inspect && (
              <InspectOverlay
                key={inspect.id}
                artifact={ART[inspect.id]}
                mode={inspect.mode}
                muted={muted}
                onAdd={() => collect(inspect.id)}
                onClose={() => setInspect(null)}
                stageRef={stageRef}
                ctrlRef={inspectCtrl}
                audio={{ state: audioState, onToggle: toggleNarration, onReplay: replayNarration, onSeek: seekNarration }}
              />
            )}

            {paused && (
              <PauseMenu
                save={save}
                unlocked={unlocked}
                worldId={worldId}
                initialTab={pauseTab}
                isTouch={isTouch}
                onResume={() => setPaused(false)}
                onTravel={travel}
                onReset={reset}
              />
            )}

            <Toasts items={toasts} />
          </>
        )}

        {flyer && (
          <div key={flyer.key} className="pointer-events-none fixed left-1/2 top-1/2 z-[60] size-28" style={{ '--tx': `${flyer.tx}px`, '--ty': `${flyer.ty}px`, animation: 'athari-fly .9s cubic-bezier(.6,0,.4,1) forwards' }}>
            {thumbs[flyer.id] ? (
              <img src={thumbs[flyer.id]} alt="" className="size-full object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.6)]" />
            ) : (
              <div className="size-full rounded-full border border-[#D9BC8E]/40 bg-[#111412]/85" />
            )}
          </div>
        )}

        {fade && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#080A09]" style={{ animation: 'athari-fade 1.8s ease-in-out forwards' }}>
            <div className="text-center">
              <p className="text-[11px] text-[#C29E68]">الوجهة</p>
              <p className={`${display.className} mt-2 text-4xl text-[#EAE4DA]`}>{fade}</p>
            </div>
          </div>
        )}

        {!mounted && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <span className={`${display.className} text-4xl text-[#C29E68]`}>أثري</span>
            <p className="text-xs text-[#9E9B94]">جاري تجهيز الجولة ثلاثية الأبعاد…</p>
          </div>
        )}
      </main>
    </div>
  )
}
