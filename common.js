async function includeSidebars() {
    // 좌측 사이드바 로드
    const leftSide = document.getElementById('sidebar-left');
    if (leftSide) {
        const res = await fetch('sidebar-left.html');
        leftSide.innerHTML = await res.text();
        
        // 현재 페이지 메뉴 강조
        const currentPage = window.location.pathname.split("/").pop() || '1-1_18.html';
        const links = leftSide.querySelectorAll('.nav-menu a');
        links.forEach(link => {
            if (link.getAttribute('href') === currentPage) {
                link.style.background = '#ffe0d6';
                link.style.color = '#ff7f50';
            }
        });
    }

    // 우측 사이드바 로드
    const rightSide = document.getElementById('sidebar-right');
    if (rightSide) {
        const res = await fetch('sidebar-right.html');
        rightSide.innerHTML = await res.text();

        // 로그인 상태 확인 및 UI 변경
        const userId = localStorage.getItem('userId');
        if (userId) {
            const authBox = rightSide.querySelector('.widget-box');
            if (authBox) {
                authBox.style.flexDirection = 'column';
                authBox.innerHTML = `
                    <p style="margin-bottom: 10px;"><strong>${userId}</strong>님 환영합니다!</p>
                    <button class="banner-button" onclick="logout()" style="width: 100%; margin: 0;">로그아웃</button>
                `;
            }
        }
        
        // 시계 시작
        startClock();
    }
}

window.logout = function() {
    localStorage.removeItem('userId');
    location.reload();
};

function startClock() {
    function changeObj() {
        let obj = document.querySelector('#t1');
        if (!obj) return;
        let d = new Date(); 
        let h = d.getHours(); 
        let m = d.getMinutes(); 
        let s = d.getSeconds(); 
        let txt = h < 12 ? "AM" : "PM";
        obj.innerHTML = `${txt} ${h} : ${m} : ${s}`;

        let hello = document.querySelector('#timehello');
        if (hello) {
            let msg = h < 11 && h > 6 ? "상쾌한 아침입니다!" : 
                      h < 17 && h >= 11 ? "맛있는 점심 드셨나요?" : 
                      "오늘 하루도 고생 많으셨습니다.";
            hello.innerHTML = msg;
        }
    }
    setInterval(changeObj, 500);
    changeObj();
}

window.addEventListener('DOMContentLoaded', includeSidebars);