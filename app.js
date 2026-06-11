document.addEventListener('DOMContentLoaded', () => {

  // Floating back to top button
  const backToTopBtn = document.getElementById('back-to-top');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  });
  
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Table of Contents Highlighting using IntersectionObserver
  const sections = document.querySelectorAll('.doc-section');
  const tocLinks = document.querySelectorAll('.toc-link');
  
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px', // Trigger when section is in the middle of viewport
    threshold: 0
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        tocLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
            // Smoothly scroll TOC if sidebar is scrollable
            link.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);
  
  sections.forEach(section => observer.observe(section));

  // Copy Code to Clipboard logic
  const copyButtons = document.querySelectorAll('.copy-btn');
  copyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const codeId = btn.getAttribute('data-code');
      const codeBlock = document.getElementById(codeId);
      if (codeBlock) {
        navigator.clipboard.writeText(codeBlock.innerText)
          .then(() => {
            const originalText = btn.innerHTML;
            btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!`;
            btn.style.borderColor = 'var(--accent-emerald)';
            btn.style.color = 'var(--accent-emerald)';
            
            setTimeout(() => {
              btn.innerHTML = originalText;
              btn.style.borderColor = '';
              btn.style.color = '';
            }, 2000);
          })
          .catch(err => {
            console.error('Failed to copy code: ', err);
          });
      }
    });
  });

  // Technical Tabs switcher
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.tech-tabs');
      const tabTarget = btn.getAttribute('data-tab');
      
      // Remove active class from all buttons and contents in this container
      parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      parent.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      // Add active class to selected button and content
      btn.classList.add('active');
      const targetContent = parent.querySelector(`.tab-content[data-tab="${tabTarget}"]`);
      if (targetContent) {
        targetContent.classList.add('active');
      }
    });
  });

  // Checklist Persistence logic
  const checklistItems = document.querySelectorAll('.checklist-item');
  const progressBar = document.getElementById('checklist-progress');
  const progressText = document.getElementById('checklist-text');
  
  // Load saved checklist states
  const savedStates = JSON.parse(localStorage.getItem('workshop_checklist')) || {};
  let checkedCount = 0;
  
  // Set initial state from localStorage
  checklistItems.forEach(item => {
    const checkbox = item.querySelector('input[type="checkbox"]');
    const itemId = item.getAttribute('data-id');
    
    if (savedStates[itemId]) {
      checkbox.checked = true;
      item.classList.add('checked');
      checkedCount++;
    }
    
    // Toggle state on click of the row (excluding checkbox itself to avoid double-firing)
    item.addEventListener('click', (e) => {
      if (e.target !== checkbox) {
        checkbox.checked = !checkbox.checked;
      }
      
      const isChecked = checkbox.checked;
      if (isChecked) {
        item.classList.add('checked');
        savedStates[itemId] = true;
      } else {
        item.classList.remove('checked');
        delete savedStates[itemId];
      }
      
      localStorage.setItem('workshop_checklist', JSON.stringify(savedStates));
      updateProgress();
    });
  });
  
  function updateProgress() {
    const total = checklistItems.length;
    const currentChecked = document.querySelectorAll('.checklist-item input[type="checkbox"]:checked').length;
    const percentage = Math.round((currentChecked / total) * 100);
    
    if (progressBar) progressBar.style.width = `${percentage}%`;
    if (progressText) progressText.innerText = `${currentChecked}/${total} hoàn thành (${percentage}%)`;
  }
  
  updateProgress(); // Initial run

  // Interactive SVG Architecture Explorer details mapping
  const architectureNodes = document.querySelectorAll('.interactive-node');
  const detailsPanel = document.getElementById('details-panel');
  const panelPlaceholder = document.getElementById('panel-placeholder');
  const panelContent = document.getElementById('panel-content');
  
  const panelTitle = document.getElementById('panel-title');
  const panelLayer = document.getElementById('panel-layer');
  const panelDesc = document.getElementById('panel-desc');
  const panelInput = document.getElementById('panel-input');
  const panelOutput = document.getElementById('panel-output');
  const panelCost = document.getElementById('panel-cost');

  const archDetails = {
    cloudfront: {
      title: 'Amazon CloudFront',
      layer: 'Edge & Security Layer',
      desc: 'Mạng lưới phân phối nội dung toàn cầu (CDN) đóng vai trò là cửa ngõ đón traffic người dùng đầu tiên. CloudFront giúp giảm độ trễ, tối ưu hóa băng thông truyền tải và đóng vai trò che giấu IP gốc của máy chủ ứng dụng.',
      input: 'HTTPS Requests từ Client',
      output: 'ALLOW Requests gửi tới Backend, chuyển Log về CloudWatch Logs',
      cost: 'Pay-as-you-go (Chỉ tính phí trên lượng Data Transfer Out)'
    },
    waf: {
      title: 'AWS WAF (Web Application Firewall)',
      layer: 'Edge & Security Layer',
      desc: 'Tường lửa ứng dụng web tích hợp trực tiếp trên CloudFront. WAF kiểm tra sâu các requests để phát hiện các mẫu tấn công OWASP Top 10 (như SQL Injection, XSS, Bad bots, DDoS mạo danh) và đưa ra quyết định ALLOW, BLOCK hoặc CHALLENGE.',
      input: 'Client HTTP requests qua CloudFront',
      output: 'Quyết định Chặn/Cho phép (ALLOW/BLOCK), xuất WAF Logs chi tiết',
      cost: '$5.00/tháng cho mỗi Web ACL + $1.00/tháng cho mỗi Rule + $0.60 trên 1 triệu requests'
    },
    cloudwatch: {
      title: 'Amazon CloudWatch Logs',
      layer: 'Edge & Security Layer',
      desc: 'Nơi tập trung lưu trữ logs thô của AWS WAF dưới dạng JSON. Tại đây, Subscription Filter được cấu hình nhằm kích hoạt tiến trình stream realtime logs này sang Kinesis Data Firehose.',
      input: 'WAF Logs thô định dạng JSON',
      output: 'Realtime Stream Data sang Kinesis Firehose',
      cost: '$0.50 trên mỗi GB log được ghi nhận'
    },
    firehose: {
      title: 'Amazon Kinesis Data Firehose',
      layer: 'Processing & Cataloging Layer',
      desc: 'Hệ thống luồng dữ liệu trung gian, thực hiện tự động chuyển định dạng log thô (JSON) sang cột (Apache Parquet) và thực hiện phân vùng dữ liệu động (Dynamic Partitioning) dựa trên thời gian thực tế ghi log mà không cần viết code Lambda.',
      input: 'Realtime JSON log stream từ CloudWatch Logs',
      output: 'Parquet Files được lưu trữ theo phân vùng thư mục trên S3 Raw Bucket',
      cost: '$0.029 trên mỗi GB dữ liệu được xử lý'
    },
    s3raw: {
      title: 'Amazon S3 (Raw Bucket)',
      layer: 'Processing & Cataloging Layer',
      desc: 'Kho lưu trữ Object cấp độ Enterprise, chứa toàn bộ logs đã được tối ưu hóa ở dạng Parquet. Cấu trúc thư mục được chia nhỏ theo năm/tháng/ngày/giờ để hỗ trợ truy vấn cục bộ.',
      input: 'Parquet files từ Kinesis Firehose',
      output: 'Đầu vào cho các câu lệnh SQL Query của Amazon Athena',
      cost: '$0.023 trên mỗi GB lưu trữ/tháng'
    },
    glue: {
      title: 'AWS Glue Data Catalog',
      layer: 'Processing & Cataloging Layer',
      desc: 'Kho thông tin Metadata lưu trữ cấu trúc bảng (Schema), kiểu dữ liệu của các trường trong logs. Áp dụng cơ chế Partition Projection giúp Athena có thể tự suy luận đường dẫn thư mục S3 dựa trên tham số thời gian mà không cần chạy Crawler quét thư mục liên tục.',
      input: 'Cấu hình Schema định sẵn',
      output: 'Schema định dạng bảng dùng cho Athena SQL Engine',
      cost: 'Miễn phí cho 1 triệu đối tượng metadata đầu tiên'
    },
    athena: {
      title: 'Amazon Athena',
      layer: 'Processing & Cataloging Layer',
      desc: 'Bộ máy truy vấn không máy chủ (Serverless Query), cho phép chạy các lệnh SQL chuẩn trực tiếp trên S3 thông qua định nghĩa cấu trúc từ Glue Catalog. Athena giúp lọc ra các request khả nghi có dấu vết tấn công trong 1 giờ qua.',
      input: 'Bảng dữ liệu trên S3 và Schema từ Glue',
      output: 'Các dòng logs đáng ngờ (dưới 5% tổng lượng log) xuất ra S3 Suspicious Logs',
      cost: '$5.00 trên mỗi TB dữ liệu được scan'
    },
    lambdaquery: {
      title: 'AWS Lambda (Query trigger)',
      layer: 'Event-driven Control',
      desc: 'Hàm xử lý Event-driven kích hoạt ngay khi S3 nhận file log mới. Hàm này gọi Athena để thực thi truy vấn khoanh vùng trong khoảng thời gian vừa ghi nhận dữ liệu, tránh quét thừa dữ liệu cũ.',
      input: 'S3 ObjectCreated Event',
      output: 'Lệnh gọi thực thi Athena Query API',
      cost: '$0.20 trên 1 triệu requests + thời gian chạy cực ngắn (tiệm cận miễn phí)'
    },
    s3suspicious: {
      title: 'Amazon S3 (Suspicious Logs)',
      layer: 'Analysis & Reporting Layer',
      desc: 'Bucket trung gian chứa các file log nhỏ được Athena lọc ra. Đây là những dòng log chứa payload nguy hiểm tiềm tàng, cần được AI thẩm định chuyên sâu.',
      input: 'File kết quả SQL (.csv) từ Athena',
      output: 'Kích hoạt Event Notification sang Lambda AI analyzer',
      cost: 'Cực kỳ nhỏ do dung lượng file lọc rất bé (<5% tổng log)'
    },
    lambdaai: {
      title: 'AWS Lambda (AI Analyzer)',
      layer: 'Analysis & Reporting Layer',
      desc: 'Trí tuệ nhân tạo điều phối viên. Kích hoạt khi có file nghi vấn trên S3, tự động bóc tách các trường cốt lõi như Client IP, URI, User-Agent, payload độc hại và định dạng thành prompt tối giản để gửi lên Amazon Bedrock.',
      input: 'File log CSV đáng ngờ trên S3',
      output: 'Yêu cầu phân tích gửi lên Bedrock, nhận lại kết quả JSON và ghi vào S3 AI Report',
      cost: '$0.20 trên 1 triệu requests'
    },
    bedrock: {
      title: 'Amazon Bedrock (Claude 3 Haiku)',
      layer: 'Analysis & Reporting Layer',
      desc: 'Mô hình ngôn ngữ lớn (LLM) tốc độ cao và giá rẻ từ Anthropic. Thực hiện phân tích ngữ cảnh của payloads và header của log, phân loại chính xác các cuộc tấn công thực tế (True Attack) và loại bỏ báo động giả (False Positive) từ các công cụ scan lành tính.',
      input: 'Prompt mô tả hành vi request kèm payload',
      output: 'JSON phân tích: Mức độ rủi ro (Risk), loại tấn công (SQLi/XSS/Bot/Scan), lý do đánh giá',
      cost: 'Input: $0.00025/1k tokens; Output: $0.00125/1k tokens (Claude 3 Haiku)'
    },
    s3report: {
      title: 'Amazon S3 (AI Report)',
      layer: 'Analysis & Reporting Layer',
      desc: 'Bucket lưu trữ kết quả phân loại cuối cùng của AI dưới định dạng sạch, sẵn sàng phục vụ cho việc tạo dashboard và gửi báo cáo thông minh.',
      input: 'File kết quả JSON từ Lambda AI',
      output: 'Kích hoạt Lambda Report delivery gửi cảnh báo',
      cost: 'Chi phí lưu trữ tối thiểu'
    },
    lambdareport: {
      title: 'AWS Lambda (Report Delivery)',
      layer: 'Report & Notification Layer',
      desc: 'Hàm chịu trách nhiệm tổng hợp các phân tích từ AI, xây dựng nội dung thông điệp báo cáo dễ hiểu và gọi API của Amazon SNS để gửi cảnh báo khẩn cấp hoặc định kỳ.',
      input: 'AI reports trên S3',
      output: 'Publish message sang Amazon SNS Topic',
      cost: '$0.20 trên 1 triệu requests'
    },
    sns: {
      title: 'Amazon SNS (Simple Notification Service)',
      layer: 'Report & Notification Layer',
      desc: 'Dịch vụ thông báo Pub/Sub đa kênh. Tiếp nhận nội dung từ Lambda và phân phối trực tiếp tới Admin qua Email, SMS hoặc Webhook tích hợp vào các kênh chat như Slack/Microsoft Teams.',
      input: 'Nội dung thông báo dạng text/JSON từ Lambda',
      output: 'Emails, SMS, hoặc Slack Messages gửi tới người quản trị',
      cost: '100,000 Email thông báo miễn phí mỗi tháng, SMS tùy thuộc quốc gia'
    }
  };

  architectureNodes.forEach(node => {
    node.addEventListener('click', () => {
      const nodeId = node.getAttribute('id');
      const details = archDetails[nodeId];
      
      if (details) {
        // Toggle Active class
        architectureNodes.forEach(n => n.classList.remove('active'));
        node.classList.add('active');
        
        // Populate and show details panel
        panelTitle.innerText = details.title;
        panelLayer.innerText = details.layer;
        panelDesc.innerText = details.desc;
        panelInput.innerText = details.input;
        panelOutput.innerText = details.output;
        panelCost.innerText = details.cost;
        
        panelPlaceholder.style.display = 'none';
        panelContent.style.display = 'block';
        
        // Smooth scroll to details panel if it goes out of view on smaller screens
        if (window.innerWidth < 768) {
          detailsPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });
  });
});
