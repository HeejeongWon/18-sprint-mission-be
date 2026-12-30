import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/Product.js";
import connectDB from "./db.js";
import productData from "./data/productData.js";

dotenv.config({ quiet: true });

async function seed() {
  await connectDB();

  try {
    await Product.deleteMany({}); // 모델에서 ()안 조건에 맞는 문서 여러개 삭제. {} 는 별도조건 없음.
    await Product.insertMany(productData);
    console.log(`🌱 시드 데이터 ${productData.length}개 삽입 완료`);
  } catch (error) {
    console.log("시드데이터 저장 실패:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("👋 DB 연결 종료");
  }
}

seed();
