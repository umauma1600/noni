// ================================================================
//  謎データ  ― ここを書き換えるだけで中身を差し替えられます
// ----------------------------------------------------------------
//  image    : 謎の全体画像（images/ フォルダに置く）。クリック後に表示
//  zoom / focus : image をどれだけ・どこを拡大するか（例: 3.2, "9% 64%"）
//                 一覧のサムネイルはこの拡大状態の image そのもので、
//                 クリック後はこの状態から全体へズームアウトする
//  clip     : 左右を何%ずつ隠して縦長の窓から始めるか（省略可。例: 37.83）
//             ズームアウトと一緒に窓も広がり、最後は画面いっぱいになる
//  title    : タイトル（省略可）
//  question : 問題文（省略可）
//  hint     : ヒント（省略可。空ならボタン非表示）
//  answer   : 答え（省略可。空ならボタン非表示）
//  explain  : 解説（省略可）
//  botsu    : true にすると本編から外れ、フッターの「没問」ページに並ぶ（省略可）
//  type     : "contract" にすると、画像の代わりに契約書の動画（contract.js）を出す（image / zoom / focus は不要）
// ================================================================
const PUZZLES = [
  {
    image: "images/q1.png",
    zoom: 3,
    focus: "12.7% 67.85%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    type: "contract",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q3.png",
    zoom: 2.05,
    focus: "49.08% 30.2%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    botsu: true, // 没問（フッターの「没問」リンク先に出る）
    image: "images/q4.png",
    zoom: 3.871,
    focus: "80.478% 67.790%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    botsu: true, // 没問（フッターの「没問」リンク先に出る）
    image: "images/q5.png",
    zoom: 2.531,
    focus: "-19.76% 33.46%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q6.png",
    zoom: 2.272,
    focus: "65.2% 7.58%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q7.png",
    zoom: 3.341,
    focus: "50.04% -3.92%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q8.png",
    zoom: 1.342,
    focus: "-89.07% 2.53%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q9.png",
    zoom: 1.813,
    focus: "48.52% 25.48%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
];
