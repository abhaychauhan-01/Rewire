document.getElementById("login-form").addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const messageDiv = document.getElementById("message");

    // Purana message clear kar do
    messageDiv.textContent = "";

    // LocalStorage se users array nikal lo
    let users = JSON.parse(localStorage.getItem("rewireUsers")) || [];

    // Check agar email aur password match karta hai
    let validUser = users.find(user => user.email === email && user.password === password);

    if (validUser) {
        messageDiv.textContent = `Welcome, ${validUser.name}!`;
        messageDiv.style.color = "green";

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 1000);
    } else {
        messageDiv.textContent = "Invalid email or password!";
        messageDiv.style.color = "red";
    }
});
