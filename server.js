require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 현재 폴더에 있는 HTML, CSS, JS 파일들을 브라우저에서 접근할 수 있도록 허용합니다.
// 보안 주의: database.db 파일이 직접 노출되지 않도록 특정 파일들만 서빙하거나 
// 정적 파일용 폴더를 따로 관리하는 것이 좋습니다.
app.use((req, res, next) => {
    const forbiddenFiles = ['.db', '.env', 'server.js', 'package.json'];
    if (forbiddenFiles.some(ext => req.path.endsWith(ext))) {
        return res.status(403).send('보안 정책상 접근이 거부되었습니다.');
    }
    next();
});
app.use(express.static(__dirname));

// SQLite 데이터베이스 연결
const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('SQLite 연결 실패:', err.message);
    else console.log('SQLite 데이터베이스 연결 성공!');
});

// 테이블 생성
db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, password TEXT, email TEXT, age INTEGER)");
});

// 회원가입 엔드포인트
app.post('/signup', async (req, res) => {
    const { id, password, email, age } = req.body;
    
    db.get("SELECT id FROM users WHERE id = ?", [id], async (err, row) => {
        if (err) return res.json({ success: false, message: 'DB 오류' });
        if (row) {
            return res.json({ success: false, message: '이미 존재하는 아이디입니다.' });
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            db.run("INSERT INTO users (id, password, email, age) VALUES (?, ?, ?, ?)", 
                [id, hashedPassword, email, age], (err) => {
                if (err) return res.json({ success: false, message: '가입 실패' });
                console.log('새 회원 가입:', id);
                res.json({ success: true });
            });
        } catch (e) {
            res.json({ success: false, message: '암호화 오류' });
        }
    });
});

// 로그인 엔드포인트
app.post('/login', async (req, res) => {
    const { id, password } = req.body;
    
    db.get("SELECT * FROM users WHERE id = ?", [id], async (err, user) => {
        if (err || !user) {
            return res.json({ success: false, message: '아이디 또는 비밀번호가 일치하지 않습니다.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch) {
            console.log('로그인 성공:', id);
            res.json({ success: true, id: user.id, message: '로그인에 성공했습니다.' });
        } else {
            res.json({ success: false, message: '아이디 또는 비밀번호가 일치하지 않습니다.' });
        }
    });
});

app.listen(port, () => {
    console.log(`서버가 http://localhost:${port} 에서 실행 중입니다.`);
    console.log(`서버가 실행 중입니다.`);
    console.log(`- 로컬 접속: http://localhost:${port}`);
    console.log(`- 네트워크 접속: http://(내 IP 주소):${port}`);
});
