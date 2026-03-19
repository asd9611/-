const { Client } = require('pg');
const express = require('express'); // 웹 서버 프레임워크 추가
const app = express();
const port = process.env.PORT || 3000; // Render에서 부여하는 포트 사용

// DB 설정 (SSL 경고를 피하기 위해 옵션 최적화)
const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// 이름 가져오는 로직을 API 형태로 변경
app.get('/', async (req, res) => {
  const tempClient = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await tempClient.connect();
    const result = await tempClient.query('SELECT name FROM test LIMIT 1');
    
    if (result.rows.length > 0) {
      const name = result.rows[0].name;
      console.log(`HELLO ${name}`);
      res.send(`<h1>HELLO ${name}</h1>`); // 웹 브라우저에 표시
    } else {
      res.send('데이터가 없습니다.');
    }
  } catch (err) {
    console.error('연결 오류:', err.stack);
    res.status(500).send('DB 연결 오류 발생');
  } finally {
    await tempClient.end();
  }
});

// 서버를 종료하지 않고 계속 띄워둠 (Render 배포 핵심)
app.listen(port, '0.0.0.0', () => {
  console.log(`서버가 포트 ${port}에서 실행 중입니다.`);
});
