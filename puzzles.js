// ================================================================
//  謎データ  ― ここを書き換えるだけで中身を差し替えられます
// ----------------------------------------------------------------
//  image    : 謎の全体画像（images/ フォルダに置く）。クリック後に表示
//  thumb    : 一覧に出す切り抜き画像（あればこちらを優先）
//  zoom / focus : thumb が無いとき、image をどれだけ・どこを拡大して一覧に出すか
//                 thumb があるときは、クリック時のズームアウトの開始位置（切り抜きに合わせる）
//  title    : タイトル（省略可）
//  question : 問題文（省略可）
//  hint     : ヒント（省略可。空ならボタン非表示）
//  answer   : 答え（省略可。空ならボタン非表示）
//  explain  : 解説（省略可）
//  type     : "contract" にすると、画像の代わりに契約書の演出（contract.js）を出す
// ================================================================
const PUZZLES = [
  {
    image: "images/q1.png",
    thumb: "images/q1-zoom.png",
    zoom: 3.2,
    focus: "9% 64%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    type: "contract",
    thumb: "images/q2-zoom.png",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
];
