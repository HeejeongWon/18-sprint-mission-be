import express from "express";
import dotenv from "dotenv";
import connectDB from "./db.js";

// 환경변수 불러오기
dotenv.config({ quiet: true }); //dotenv가 제공하는 메서드로 .env에 작성한 값을 process.env서 사용할수 있게.

// Express 로 앱생성 하여 변수로 저장.
const app = express();

app.use(express.json()); // JSON 요청 본문을 해석하여 req.body에 담아주는 Express의 미들웨어 등록

// 2. 포트번호 설정
const PORT = process.env.PORT || 3000;

// 임시데이터 (나중에 DB로 교체)
const products = [
  {
    id: 1,
    name: "아이폰 15",
    price: 800000,
  },
  {
    id: 2,
    name: "아이폰 17",
    price: 10000,
  },
];
let nextProductId = 3;

// 3. 기본 라우트: 루트 경로(/)로 GET 요청이 들어오면 콜백 함수 실행
app.get("/", (req, res) => {
  console.log("사용자가 접속했습니다");
  res.send("서버가 잘 동작해요!"); // 해당 경로 접속시 브라우저화면으로 메세지를 보냄
});

// 4. 상품 목록 조회 라우트 app.메서드(경로, 처리함수)
app.get("/products", (req, res) => {
  console.log("상품 목록 조회 요청이 들어왔습니다");

  const keyword = req.query.keyword;
  let result = products;
  if (keyword) {
    result = products.filter((item) => item.name.includes(keyword));
  }
  res.status(200).json(result);
});

// 5. 특정 항목 조회하기
app.get("/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((item) => item.id === id);

  if (!product) {
    res.status(404).json({ message: "상품을 찾을 수 없습니다" });
    return;
  }
  res.status(200).json(product);
});

// 6. 상품 등록하기
app.post("/products", (req, res) => {
  const { name, description, price, tags } = req.body ?? {};

  // 상품명 필수 입력 검사
  if (!name) {
    res.status(400).json({ message: "상품명을 입력해주세요." });
    return;
  }

  //필수 항목 확인
  if (!description) {
    res.status(400).json({ message: "상품 소개를 입력해주세요." });
    return;
  }

  //가격 유효성 검사
  if (typeof price !== "number" || price <= 0) {
    res.status(400).json({ message: "판매가격은 0보다 큰 숫자여야 합니다." });
    return;
  }

  // 태그 유효성 검사. 빈 배열 []은 JavaScript에서 참으로 평가되기 때문에 !tags만으로는 걸러지지 않음.
  if (!Array.isArray(tags) || tags.length === 0) {
    res.status(400).json({ message: "태그를 하나 이상 입력해주세요." });
    return;
  }

  const newProduct = {
    id: nextProductId++,
    name,
    description,
    price,
    tags,
  };

  products.push(newProduct);

  res.status(201).json(newProduct);
  return;
});

// 상품 수정하기
app.patch("/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((item) => item.id === id);

  if (index === -1) {
    res.status(404).json({ message: "상품을 찾을 수 없습니다." });
    return;
  }

  const product = products[index];
  products[index] = { ...product, ...req.body, id: product.id };

  res.status(200).json(products[index]);
  return;
});

// 상품 삭제하기
app.delete("/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((item) => item.id === id);

  if (index === -1) {
    res.status(404).json({ message: "상품을 찾을 수 없습니다." });
    return;
  }

  // 배열.splice(시작 인덱스, 삭제할 개수); splice()는 삭제한 요소를 배열로 반환함.
  const deleted = products.splice(index, 1)[0];
  res.status(200).json({ message: "상품이 삭제되었습니다", data: deleted });
});
//서버 시작 전에 몽고DB연결
await connectDB();

// 서버 시작하기 app.listen(포트번호, 서버가 실행되면 호출할 함수);
app.listen(PORT, () => {
  console.log(`🚀 서버 실행: \x1b[36mhttp://localhost:${PORT}/\x1b[0m`);
  // vs code로 npm run dev를 실행시 터미널에 메세지를 보냄
  // 크롬 개발자 도구 콘솔에 출력되는 것이 아님!!
});

// console.log()는 코드가 실행되는 환경에 출력함!
// res.send()는 요청을 보낸 상대에게 데이터를 전달해.
// 프론트엔드 React는 실행환경: 브라우저,  콘솔로그 메세지가 브라우저 개발자도구 콘솔에 뜸.
// 백엔드 Express는 는 실행환경: Node.js, 콘솔로그 메세지가 VS Code 터미널에 뜸. res.send()로는 클라이언트(브라우저)에 응답전송
