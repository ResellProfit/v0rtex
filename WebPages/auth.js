// --- 1. INITIALIZATION ---
const supabaseUrl = 'https://dqlmytkeiuspxfknesvp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRxbG15dGtlaXVzcHhma25lc3ZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUyNDg0NDcsImV4cCI6MjA5MDgyNDQ0N30.6dn9IFPPC5iEskv9xeNdzD7huSKOZFRrkowXl6vzAE8';
const _supabase = supabase.createClient(supabaseUrl, supabaseKey);

// --- 2. PERSISTENCE & SESSION CONTROL ---
_supabase.auth.onAuthStateChange(async (event, session) => {
    const path = window.location.pathname;

    if (session) {
        console.log("Logged in as:", session.user.email);
        
        const { data: profile } = await _supabase
            .from('profiles')
            .select('is_banned')
            .eq('id', session.user.id)
            .single();

        if (profile?.is_banned && !path.includes('ban.html')) {
            window.location.href = 'ban.html';
            return;
        }

        if (path.includes("Login.html") || path.includes("Register.html")) {
            window.location.href = "homepage.html";
        }
    } else {
        const protectedPages = ["homepage.html", "avatar.html", "admin.html", "profile.html"];
        if (protectedPages.some(p => path.includes(p))) {
            window.location.href = "Login.html";
        }
    }
});

// --- 3. LOGIN LOGIC ---
async function loginUser(u, p) {
    console.log("🔍 Checking credentials...");
    
    const { data: profile, error: findError } = await _supabase
        .from('profiles')
        .select('email')
        .eq('username', u)
        .single();

    if (findError || !profile) {
        alert("❌ Error: That username doesn't exist in our records.");
        return;
    }

    const { error: authError } = await _supabase.auth.signInWithPassword({
        email: profile.email,
        password: p
    });

    if (authError) {
        alert("⚠️ Login Failed: Incorrect password or invalid account.");
    } else {
        alert("✅ Success! Entering v0rtex...");
        window.location.href = "homepage.html";
    }
}

// --- 4. REGISTRATION LOGIC ---
async function registerUser(u, em, p, b, g) {
    console.log("🛰️ Sending registration data...");
    
    const { data, error } = await _supabase.auth.signUp({
        email: em,
        password: p,
        options: {
            data: {
                username: u,
                birthday: b,
                gender: g
            }
        }
    });

    if (error) {
        alert("❌ Registration Failed: " + error.message);
    } else {
        alert("🎉 Account Created Successfully! Welcome to v0rtex, " + u + ".");
        window.location.href = "homepage.html";
    }
}

// --- 5. LOGOUT ---
async function logout() {
    await _supabase.auth.signOut();
    window.location.href = "Login.html";
}

// --- 6. EVENT LISTENERS ---
window.onload = () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.onsubmit = (e) => {
            e.preventDefault();
            const user = document.getElementById('loginUser').value;
            const pass = document.getElementById('loginPass').value;
            loginUser(user, pass);
        };
    }

    const regForm = document.getElementById('regForm');
    if (regForm) {
        regForm.onsubmit = (e) => {
            e.preventDefault();
            const user = document.getElementById('regUser').value;
            const email = document.getElementById('regEmail').value;
            const pass = document.getElementById('regPass').value;
            const birth = document.getElementById('regBirth').value;
            const gender = document.getElementById('regGender').value;
            registerUser(user, email, pass, birth, gender);
        };
    }
};