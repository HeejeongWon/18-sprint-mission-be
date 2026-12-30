import express from "express";
import dotenv from "dotenv";
import connectDB from "./db.js";
import Product from "./models/Product.js";
import cors from "cors";

// 환경변수 불러오기
dotenv.config({ quiet: true }); //dotenv가 제공하는 메서드로 .env에 작성한 값을 process.env서 사용할수 있게.

// Express 로 앱생성 하여 변수로 저장.
const app = express();

app.use(cors()); //개발하는 동안은 모든 출처에 대해 CORS 허용.
app.use(express.json()); // JSON 요청 본문을 해석하여 req.body에 담아주는 Express의 미들웨어 등록

// 2. 포트번호 설정
const PORT = process.env.PORT || 3000;

// 3. 기본 라우트: 루트 경로(/)로 GET 요청이 들어오면 콜백 함수 실행
app.get("/", (req, res) => {
  console.log("사용자가 접속했습니다");
  res.send("서버가 잘 동작해요!"); // 해당 경로 접속시 브라우저화면으로 메세지를 보냄
});

// 4. 상품 목록 조회 라우트 app.메서드(경로, 처리함수)
app.get("/products", async (req, res) => {
  console.log("상품 목록 조회 요청이 들어왔습니다");

  const keyword = req.query.keyword;
  const orderBy = req.query.orderBy;
  const offset = Number(req.query.offset ?? 0);
  const limit = Number(req.query.limit ?? 10);

  // offset 유효성 검사
  if (!(offset >= 0)) {
    res.status(400).json({ message: "offset은 0 이상이어야 합니다." });
    return;
  }
  // limit 유효성 검사
  if (!(limit >= 1)) {
    res.status(400).json({ message: "limit은 1 이상이어야 합니다." });
    return;
  }

  // 상품 조회 및 정렬
  let result;

  if (orderBy === "recent") {
    result = await Product.find().sort({ createdAt: -1 }); //-1은 내림차순,높은가격순,최신날짜순
  } else {
    result = await Product.find();
  }

  // 상품 검색
  if (keyword) {
    result = result.filter(
      (item) =>
        item.name.includes(keyword) || item.description.includes(keyword),
    );
  }
  // 검색 결과 전체 상품 개수
  const totalCount = result.length;

  // 페이지네이션. pagedProducts 는 해당 페이지에 표시할 상품들을 담은 배열.
  // 나중에 프론트엔드에서는 offset = (page-1) * limit 로 활용.
  // 프론트엔드에서 전달받은 offset과 limit을 기준으로
  // index가 offset 이상, offset + limit 미만인 상품만 추출
  const pagedProducts = result.filter(
    (item, index) => index >= offset && index < offset + limit,
  );

  // list 는 프론트엔드로 보낼 정보로 상품을 담은 배열.
  const list = pagedProducts.map((item) => ({
    id: item._id,
    name: item.name,
    price: item.price,
    favoriteCount: item.favoriteCount,
    createdAt: item.createdAt,
  }));

  res.status(200).json({ list, totalCount });
});

// 5. 특정 상품 조회하기
app.get("/products/:id", async (req, res) => {
  const id = req.params.id;
  const product = await Product.findById(id);

  if (!product) {
    res.status(404).json({ message: "상품을 찾을 수 없습니다" });
    return;
  }
  res.status(200).json({
    id: product._id,
    name: product.name,
    description: product.description,
    price: product.price,
    tags: product.tags,
    favoriteCount: product.favoriteCount,
    createdAt: product.createdAt,
  });
});

// 6. 상품 등록하기
app.post("/products", async (req, res) => {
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
  if (typeof price !== "number" || price < 0) {
    res.status(400).json({ message: "판매가격은 0 이상, 숫자여야 합니다." });
    return;
  }

  // 태그 유효성 검사. 빈 배열 []은 JavaScript에서 참으로 평가되기 때문에 !tags만으로는 걸러지지 않음.
  if (!Array.isArray(tags) || tags.length === 0) {
    res.status(400).json({ message: "태그를 하나 이상 입력해주세요." });
    return;
  }

  const newProduct = await Product.create({
    name,
    description,
    price,
    tags,
  });

  res.status(201).json(newProduct);
  return;
});

// 상품 수정하기
app.patch("/products/:id", async (req, res) => {
  const id = req.params.id;

  // Product.findByIdAndUpdate(상품ID, 수정할데이터, 옵션);
  const updatedProduct = await Product.findByIdAndUpdate(id, req.body, {
    returnDocument: "after",
    runValidators: true,
    // returnDocument: "after"	수정 완료 후의 상품 반환
    // runValidators: true	수정 시 스키마 유효성 검사 실행
  });

  if (!updatedProduct) {
    res.status(404).json({ message: "상품을 찾을 수 없습니다." });
    return;
  }

  res.status(200).json(updatedProduct);
  return;
});

// 상품 삭제하기
app.delete("/products/:id", async (req, res) => {
  const id = req.params.id;
  const deletedProduct = await Product.findByIdAndDelete(id);

  if (!deletedProduct) {
    res.status(404).json({ message: "상품을 찾을 수 없습니다." });
    return;
  }

  res
    .status(200)
    .json({ message: "상품이 삭제되었습니다", data: deletedProduct });
  return;
});

// 공통 에러 처리 미들웨어. next 	다음 미들웨어로 전달하는 함수. Express에서는 매개변수가 4개인 함수를 에러 처리 미들웨어로 인식
app.use((error, req, res, next) => {
  if (error.name === "ValidationError") {
    res.status(400).json({ message: error.message });
    return;
  }
  if (error.name === "CastError") {
    res.status(400).json({ message: "잘못된 데이터 형식입니다." });
    return;
  }
  if (error.type === "entity.parse.failed") {
    //요청 본문에 쉼표나 따옴표 등을 잘못 작성한 경우
    res.status(400).json({ message: "잘못된 JSON 형식입니다" });
    return;
  }
  console.error(error);

  res.status(500).json({ message: "서버 내부 오류가 발생했습니다" });
  return;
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
