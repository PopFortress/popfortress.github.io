// contains user accounts login, logout and authentication logic

const loginBtn = $('.login__button');
const emailEmailInput = $('.login_email__email_input');
const emailPwdInput = $('.login_email__pasword_input');
const submitLoginEmailBtn = $('.login__login_email_btn');
const qrMethodBtn = $('.login__qr_method_btn');

const emailMethodWrapper = $('.login__email_wrapper');
const qrMethodWrapper = $('.login__qr_wrapper');
const accountMethodBtn = $('.login__account_method_btn');
const captchaMethodBtn = $('.login__captcha_method_btn');
const captchaMethodDlg = $('.login__captcha_dlg');
const captchaPhoneInput = $('.login__captcha__phone_input');
const captchaInput = $('.login__captcha__captcha_input');
const captchaGetBtn = $('.captcha_btn');
const captchaLoginBtn = $('.login__captcha_dlg__confirm_btn');


const qrImg = $('.login__qr__img');
const qrLink = $('.login__qr__link');
const qrInfo = $('.login__form__qr__info');

const headerUsername = $('.header__username');
const headerAvatar = $('.header__avatar');
const accountMenu = $('.account__menu');
const accountLogout = $('.account__logout');
const headerVipBadge = $('.header__vip_badge');

const loginBox = $('.header__account__login_wrapper');
const accountBox = $('.header__account__user_wrapper');

const cookieLoginEles = {
    btn: $('.login__cookie_method_btn'),
    dlg: $('#menu-drawer__cookie_login'),
    cookieInput: $('.login_cookie__cookie_input'),
    doneBtn: $('.login_cookie__done_btn'),
};

cookieLoginEles.btn.onclick = () => {
    cookieLoginEles.cookieInput.value = '';
    menudrawer.open(cookieLoginEles.dlg);
};

cookieLoginEles.doneBtn.onclick = () => {
    const cookie = cookieLoginEles.cookieInput.value.trim();
    if (cookie) {
        authenticator.cookie = localStorage.rr_cookie = cookie;
        menudrawer.close(cookieLoginEles.dlg);
        mdui.snackbar({ message: '✅ Cookie 已设置。' });
        authenticator.isLoggedIn = true;
        authenticator.fetchUserInfo();
        switchPage('main');
    };
};

loginBtn.onclick = () => {
    switchPage('auth');
};

class Authenticator {
    constructor(options) {
        this.account = options.account;
        this.cookie;
        this.qrImgUrl = '';
        this.isLoggedIn = false;
        this.userId = 0;
    };
    loginEmail(options) {
        const email = options.email;
        const password = options.password;
        submitLoginEmailBtn.disabled = submitLoginEmailBtn.loading = true;
        xhr.open('GET', `${apiServer}/login%3Femail=${email}%26password=${password}`);
        xhr.send();
        xhr.onload = () => {
            const data = JSON.parse(xhr.responseText);
            if (data.code === 501 || data.code === 502) {
                mdui.snackbar({ message: '账号或密码错误。' });
            } else if (data.code === 200) {
                this.cookie = localStorage.rr_cookie = encodeURIComponent(data.cookie);
                mdui.snackbar({ message: '登录成功。' });
                this.isLoggedIn = true;
                this.fetchUserInfo();
                switchPage('main');
            } else {
                mdui.snackbar({ message: `${data.code} ${data.message}` });
            };

            submitLoginEmailBtn.disabled = submitLoginEmailBtn.loading = false;
        };
    };
    loginQrcode(key) {
        xhr.open('GET', `${apiServer}/login/qr/check%3Fkey=${key}?r=${Date.now()}`);
        xhr.send();
        xhr.onload = () => {
            const data = JSON.parse(xhr.responseText);
            if (data.code === 800) {
                qrInfo.innerText = '二维码已失效，请重新登录。';
                qrImg.classList.add('expired');
            } else if (data.code === 802) {
                qrInfo.innerText = '请确认授权以登录。';
            } else if (data.code === 803) {
                qrInfo.innerText = '登录成功。';
                this.cookie = localStorage.rr_cookie = encodeURIComponent(data.cookie);
                mdui.snackbar({ message: '登录成功。' });
                switchPage('main');
                this.isLoggedIn = true;
                this.fetchUserInfo();
            };

            if (!this.isLoggedIn) {
                setTimeout(() => { this.loginQrcode(key); }, 2000);
            };
        };
    };
    loginCaptcha(options) {
        const phone = options.phone;
        const captcha = options.captcha;
        xhr.open('GET', `${apiServer}/captcha/verify?phone=${phone}&captcha=${captcha}`);
        xhr.send();
        xhr.onload = () => {
            const data = JSON.parse(xhr.responseText);
            if (data.code === 200) {
                xhr.open('GET', `${apiServer}/login/cellphone?phone=${phone}&captcha=${captcha}`);
                xhr.send();
                xhr.onload = () => {
                    const data = JSON.parse(xhr.responseText);
                    if (data.code === 501 || data.code === 502) {
                        mdui.snackbar({ message: '账号或密码错误。' });
                    } else if (data.code === 200) {
                        this.cookie = localStorage.rr_cookie = encodeURIComponent(data.cookie);
                        mdui.snackbar({ message: '登录成功。' });
                        this.isLoggedIn = true;
                        this.fetchUserInfo();
                        switchPage('main');
                    } else {
                        mdui.snackbar({ message: `${data.code} ${data.message}` });
                        if (data.redirectUrl) {
                            window.open(data.redirectUrl, '_blank');
                        };
                    };
                };
            };
        };
    };
    fetchUserInfo() {
        xhr.open('GET', `${apiServer}/user/account%3Fcookie=${this.cookie}?r=${Date.now()}`);
        xhr.send();
        xhr.onload = () => {
            const data = JSON.parse(xhr.responseText);
            if (data.profile) {
                this.isLoggedIn = true;
                this.userId = data.profile.userId;
                loginBox.style.display = 'none';
                accountBox.style.display = 'inherit';

                headerUsername.innerText = data.profile.nickname;
                headerAvatar.src = data.profile.avatarUrl;
            } else {
                this.isLoggedIn = false;
                loginBox.style.display = 'inherit';
                accountBox.style.display = 'none';
            };

            xhr.open('GET', `${apiServer}/vip/info%3Fcookie=${this.cookie}`);
            xhr.send();
            xhr.onload = () => {
                const data = JSON.parse(xhr.responseText);
                if (data.data.redVipLevel) {
                    headerVipBadge.style.display = 'inherit';
                    headerVipBadge.src = data.data.redVipLevelIcon;
                } else {
                    headerVipBadge.style.display = 'none';
                };
            };
        };
    };
    logout() {
        xhr.open('GET', `${apiServer}/logout`);
        xhr.send();
        xhr.onload = () => {
            this.isLoggedIn = false;
            this.cookie = localStorage.rr_cookie = '';
            this.fetchUserInfo();
        };
    };
};

const authenticator = new Authenticator({ account: 'guest' });
if (localStorage.rr_cookie) {
    authenticator.cookie = localStorage.rr_cookie;
    authenticator.isLoggedIn = true;
};
authenticator.fetchUserInfo();


submitLoginEmailBtn.onclick = attemptLoginEmail;

function attemptLoginEmail() {
    const email = emailEmailInput.value.trim();
    const pwd = emailPwdInput.value.trim();
    if (emailEmailInput.checkValidity() && emailPwdInput.checkValidity() && email && pwd) {
        authenticator.loginEmail({
            email: emailEmailInput.value.trim(),
            password: emailPwdInput.value.trim()
        });
    };
};

emailPwdInput.onkeydown = (e) => {
    if (e.key === 'Enter') {
        attemptLoginEmail();
    };
};

accountLogout.onclick = () => {
    mdui.confirm({
        headline: '登出账户',
        description: '你即将登出账户。',
        onConfirm: () => { authenticator.logout(); },
    });
};

qrMethodBtn.onclick = () => {
    emailMethodWrapper.style.display = 'none';
    qrMethodWrapper.style.display = 'flex';
    qrMethodBtn.style.display = 'none';
    accountMethodBtn.style.display = 'block';

    qrImg.classList.remove('expired');

    if (!authenticator.qrImgUrl) {
        xhr.open('GET', `${apiServer}/login/qr/key`);
        xhr.send();
        xhr.onload = () => {
            const data = JSON.parse(xhr.responseText);
            const unikey = data.data.unikey;
            xhr.open('GET', `${apiServer}/login/qr/create%3Fkey=${unikey}&qrimg=true`);
            xhr.send();
            xhr.onload = () => {
                const data = JSON.parse(xhr.responseText);
                authenticator.qrImgUrl = data.data.qrimg;
                qrImg.src = authenticator.qrImgUrl;
                qrLink.href = data.data.qrurl;
                authenticator.loginQrcode(unikey);
            };
        };
    };
};

accountMethodBtn.onclick = () => {
    emailMethodWrapper.style.display = 'flex';
    qrMethodWrapper.style.display = 'none';
    qrMethodBtn.style.display = 'block';
    accountMethodBtn.style.display = 'none';
};

captchaMethodBtn.onclick = () => {
    captchaPhoneInput.value = captchaInput.value = '';
    captchaMethodDlg.open = true;
};

captchaGetBtn.onclick = () => {
    captchaGetBtn.disabled = captchaGetBtn.loading = true;
    const phone = captchaPhoneInput.value.trim();
    if (captchaPhoneInput.checkValidity() && phone) {
        xhr.open('GET', `${apiServer}/captcha/sent%3Fphone=${phone}`);
        xhr.send();
        xhr.onload = () => {
            const data = JSON.parse(xhr.responseText);
            if (data.code === 200) {
                captchaGetBtn.innerText = '验证码已发送';
                setTimeout(() => {
                    captchaGetBtn.innerText = '获取验证码';
                    captchaGetBtn.disabled = false;
                }, 30000);
            };
            captchaGetBtn.loading = false;
        };
    };
};

captchaLoginBtn.onclick = () => {
    captchaMethodDlg.open = false;
    const phone = captchaPhoneInput.value.trim();
    const captcha = captchaInput.value.trim();
    if (captchaPhoneInput.checkValidity() && captchaInput.checkValidity() && phone && captcha) {
        authenticator.loginCaptcha({
            phone: captchaPhoneInput.value.trim(),
            captcha: captchaInput.value.trim()
        });
    };
};