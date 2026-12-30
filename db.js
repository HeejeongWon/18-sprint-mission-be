import mongoose from "mongoose";

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB 연결 성공!");
  } catch (error) {
    console.error("❌ MongoDB 연결 실패:", error.message);
    process.exit(1);
  }
}

export default connectDB;

// 공부용 코멘트
// 프론트엔드 : React,
// 백엔드서버 : Express로 내 맥북에 서버 만들어 요청 처리,유효성 검사,
// 데이터베이스 : MongoDB로 사용. Mongoose로 백엔드에서 DB 연결 및 조작

// .connect는 몽구스에서 제공하는 메서드

// 개념적으로 process 는 브라우저의 window객체 처럼 Node.js 의 기본 전역객체다.
// process = {
//   env: {
//     MONGODB_URI: "데이터베이스연결주소",
//     PORT: "3000"
//   }
// }
// 그래서 위와같이 process.env.MONGODB_URI로 접근가능함.

// exit()은 process 객체가 제공하는 프로그램 종료 메서드.
// process.exit(0); // 정상 종료
// process.exit(1); // 오류로 인한 종료
