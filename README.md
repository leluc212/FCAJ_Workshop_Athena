# 🚀 AWS Serverless Security Analytics & Threat Intelligence System
### Advanced Analytics with Athena & AI-Powered Event-Driven SecOps on AWS

![Architecture Diagram](architecture1.jpg)

## 📌 Giới thiệu (Overview)

**AWS Serverless Security Analytics System** là giải pháp phân tích an ninh mạng thế hệ mới, tự động hóa 100% quy trình thu thập, nén, truy vấn và thẩm định log từ **AWS WAF** theo mô hình **Event-driven**.

Các giải pháp SIEM / Log Analytics truyền thống thường gặp 3 thách thức lớn:
1. **Chi phí lưu trữ & truy vấn khổng lồ** do duy trì log JSON thô và scan toàn bộ dữ liệu.
2. **Độ trễ cao** do chạy các tác vụ ETL hoặc Cron-job định kỳ.
3. **Nhiễu cảnh báo (False Positives)** khiến đội ngũ SecOps quá tải bởi hàng ngàn cảnh báo giả từ bot hoặc công cụ scan tự động.

Hệ thống này giải quyết triệt để các vấn đề trên bằng mô hình **Phân tích 2 lớp (Dual-Layer Defense)**: sử dụng **Amazon Athena SQL** để lọc thô siêu nhanh ở tầng dữ liệu và **Amazon Bedrock (Claude 3 Haiku)** để phân tích sâu ngữ cảnh ở tầng AI.

---

## 🎯 Giá trị nổi bật & Con số ấn tượng (Key Highlights)

| Tiêu chí | Giải pháp truyền thống | Hệ thống AWS Serverless AI SecOps | Mức độ tối ưu |
| :--- | :--- | :--- | :--- |
| **Dung lượng lưu trữ S3** | JSON thô (kích thước lớn) | Apache Parquet (Columnar + Compressed) | 📉 **Giảm ~80%** |
| **Chi phí truy vấn Athena** | Scan toàn bộ dữ liệu (Full scan) | Partition Projection (`year/month/day/hour`) | 📉 **Giảm ~90%** |
| **Chi phí AI (Bedrock)** | Gửi toàn bộ Log thô lên LLM | Lọc 2 lớp: Athena lọc >95% log sạch trước | 📉 **Giảm ~95%** |
| **Độ trễ cảnh báo** | Quét định kỳ (Batch / Cron-job) | Event-driven 100% (`S3:ObjectCreated`) | ⚡ **Near Real-time** |
| **Quản trị hạ tầng** | Quản lý Server / Cluster | 100% Serverless (Pay-as-you-go) | 🛡️ **NoOps / Auto-scale** |
| **Chi phí thử nghiệm** | Hàng trăm USD | **$3 - $8 USD** (phù hợp AWS Free Tier) | 💵 **Tối ưu tối đa** |

---

## 🏗️ Kiến trúc hệ thống (System Architecture)

Kiến trúc được chia thành 4 tầng chức năng chuyên biệt:

### 1. Edge & Security Layer
* **Amazon CloudFront:** Tối ưu truyền tải CDN và che giấu IP gốc của backend.
* **AWS WAF:** Tường lửa ứng dụng web chặn lọc các mối đe dọa OWASP Top 10 (SQLi, XSS, Bad Bot, Rate Limit...).
* **CloudWatch Logs:** Tập trung lưu trữ logs thô từ WAF và chuyển tiếp qua Subscription Filter.

### 2. Processing & Cataloging Layer
* **Amazon Kinesis Data Firehose:** Chuyển đổi định dạng log thô (JSON) sang dạng cột (**Apache Parquet**) và thực hiện **Dynamic Partitioning** theo thời gian (`year/month/day/hour`) ghi vào S3 Raw Bucket mà không cần viết code Lambda ETL.
* **AWS Glue Data Catalog:** Lưu trữ schema metadata và áp dụng **Partition Projection** giúp Athena tự động nhận diện cấu trúc phân vùng mà không cần chạy Glue Crawler.
* **Amazon Athena:** Bộ máy truy vấn SQL phân tán Serverless dùng để bóc tách và lọc các request nghi vấn.

### 3. Analysis & Reporting Layer (AI Core)
* **AWS Lambda (Query Trigger):** Nhận sự kiện `s3:ObjectCreated` từ S3 Raw Bucket và kích hoạt Athena chỉ truy vấn duy nhất phân vùng trong giờ hiện tại.
* **S3 Suspicious Logs:** Kho chứa các dòng log có dấu hiệu bất thường (<5% tổng lượng log).
* **AWS Lambda (AI Analyzer):** Bóc tách các trường dữ liệu cốt lõi (Client IP, URI, Payload, User-Agent) và tạo prompt tối giản gửi tới **Amazon Bedrock**.
* **Amazon Bedrock (Claude 3 Haiku):** LLM thế hệ mới đọc hiểu ngữ cảnh payload, phân loại tấn công và đánh giá mức độ rủi ro (Risk Level), triệt tiêu các báo động giả (False Positive).

### 4. Report & Notification Layer
* **AWS Lambda (Report Delivery):** Đọc kết quả phân tích sạch từ S3 AI Report và tổng hợp thông điệp.
* **Amazon SNS:** Đa kênh phân phối cảnh báo (Email, SMS, Webhook Slack/Teams) tức thì tới quản trị viên.

---

## 🛠️ Hướng dẫn triển khai (Deployment Guide)

### Yêu cầu tiên quyết (Prerequisites)
* Tài khoản AWS có quyền IAM Quản trị (Administrator).
* Đã bật model **Anthropic Claude 3 Haiku** trong Amazon Bedrock console.

### Các bước cài đặt nhanh:
1. **Tạo S3 Buckets:**
   * `s3-waf-raw-logs-xxxx` (Lưu log Parquet)
   * `s3-waf-suspicious-logs-xxxx` (Lưu log nghi vấn từ Athena)
   * `s3-waf-ai-reports-xxxx` (Lưu kết quả JSON từ Bedrock)
2. **Cấu hình Kinesis Data Firehose:**
   * Source: Direct PUT / CloudWatch Logs.
   * Record transformation: Enable Apache Parquet conversion via AWS Glue Schema.
   * Dynamic Partitioning: Enable with prefix `year=!{timestamp:yyyy}/month=!{timestamp:MM}/day=!{timestamp:dd}/hour=!{timestamp:HH}/`.
3. **Thiết lập AWS Glue & Athena:**
   * Tạo Glue Table định nghĩa các trường WAF log.
   * Bật Partition Projection trong Table Parameters.
4. **Deploy AWS Lambda Functions & S3 Triggers:**
   * `Lambda-Query-Athena`: Trigger từ `S3 Raw Bucket`.
   * `Lambda-AI-Analyzer`: Trigger từ `S3 Suspicious Logs Bucket`.
   * `Lambda-Report-Delivery`: Trigger từ `S3 AI Report Bucket`.
5. **Cấu hình Amazon SNS:**
   * Tạo SNS Topic và subscribe Email/Webhook của bạn để nhận cảnh báo.

---

## 🧹 Quy trình dọn dẹp tài nguyên (Cleanup Checklist)

Để tránh phát sinh chi phí sau khi thử nghiệm hoặc làm Workshop, hãy dọn dẹp tài nguyên theo trình tự sau:

- [ ] **1. Log & Ingestion:** Xóa Subscription Filter trên CloudWatch Logs Group & xóa Kinesis Firehose Delivery Stream.
- [ ] **2. Catalog & Storage:** Xóa Database/Table trên AWS Glue Data Catalog & Empty / Delete 3 S3 Buckets.
- [ ] **3. Compute & Analytics:** Xóa Query History / Workgroup trên Athena & Xóa 3 Lambda Functions kèm S3 Triggers.
- [ ] **4. Notification & IAM:** Xóa Amazon SNS Topic/Subscriptions & Xóa các IAM Roles/Policies liên quan.

---

## 📊 Giao diện tài liệu Workshop cục bộ (Interactive Web App)

Dự án có đi kèm một giao diện Dashboard / Tài liệu học tập tương tác (HTML/CSS/JS):
* **Xem sơ đồ kiến trúc tương tác (Interactive Architecture Explorer)**
* **Bảng tính chi phí & thời gian ước tính**
* **Checklist dọn dẹp tài nguyên tích hợp lưu trạng thái (LocalStorage)**

Mở file `index.html` trên trình duyệt để trải nghiệm giao diện.

---

## 📝 Giấy phép (License)
Dự án được phát hành theo giấy phép [MIT License](LICENSE).
