document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('id').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, password })
        });

        const data = await response.json();

        if (data.success) {
            alert(data.message);
            localStorage.setItem('userId', id); // 브라우저에 로그인 정보 저장
            // 로그인 성공 시 메인 페이지로 이동
            window.location.href = '1-1_18.html';
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('로그인 중 오류가 발생했습니다.');
    }
});