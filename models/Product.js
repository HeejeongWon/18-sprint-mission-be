import mongoose from "mongoose";

// 상품 스키마 정의
const productSchema = new mongoose.Schema(
  {
    // 상품 데이터의 항목과 규칙 정의
    name: {
      type: String, //여기서는 String이라는 생성자 사용
      required: [true, "상품명은 필수입니다."],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "상품 소개는 필수입니다."],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "상품 가격은 필수입니다."],
      min: [0, "판매가격은 0원 이상이어야 합니다"],
    },
    tags: {
      type: [{ type: String, trim: true }],
      required: [true, "태그는 필수입니다."],
    },
    favoriteCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    // 스키마 전체에 적용할 옵션 설정
    timestamps: true,
  },
);

const Product = mongoose.model("Product", productSchema);
//mongoose.model("등록할 모델명 대문자시작", 위에서정의한 스키마변수 )

export default Product;

// 공부용 코멘트
// 스키마는 데이터의 구조를 정의
// 모델은 그 구조를 바탕으로 실제 데이터베이스를 다루는 역할
// Product는 MongoDB에 저장된 상품 데이터를 조회하고 조작할 수 있는 모델
// 나중에 메서드로 사용.
// Product.find()	상품 목록 조회
// Product.findById()	상품 상세 조회
// Product.create()	상품 등록
// Product.findByIdAndUpdate()	상품 수정
// Product.findByIdAndDelete()	상품 삭제
