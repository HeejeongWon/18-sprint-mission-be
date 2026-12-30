import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/Product.js";
import connectDB from "./db.js";

dotenv.config({ quiet: true });

//초기 상품 데이터
const seedData = [
  {
    name: "아이폰 15",
    description: "사용한 지 한 달 된 아이폰입니다.",
    price: 800000,
    tags: ["애플", "아이폰"],
  },
  {
    name: "맥북 에어",
    description: "상태가 좋은 맥북 에어 판매합니다.",
    price: 1000000,
    tags: ["애플", "맥북"],
  },
];

async function seed() {
  await connectDB();

  try {
    await Product.deleteMany({}); // 모델에서 ()안 조건에 맞는 문서 여러개 삭제. {} 는 별도조건 없음.
    await Product.insertMany(seedData);
    console.log(`🌱 시드 데이터 ${seedData.length}개 삽입 완료`);
  } catch (error) {
    console.log("시드데이터 저장 실패:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("👋 DB 연결 종료");
  }
}

seed();
