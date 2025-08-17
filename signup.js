document.getElementById("signup-form").addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const messageBox = document.getElementById("message");

    // Message reset
    messageBox.textContent = "";
    messageBox.style.color = "";

    if (!name || !email || !password) {
        messageBox.textContent = "Please fill all fields";
        messageBox.style.color = "red";
        return;
    }

    let users = JSON.parse(localStorage.getItem("rewireUsers")) || [];

    if (users.some(user => user.email === email)) {
        messageBox.textContent = "User already exists with this email!";
        messageBox.style.color = "red";
        return;
    }

    const newUser = { name, email, password };
    users.push(newUser);
    localStorage.setItem("rewireUsers", JSON.stringify(users));

    messageBox.textContent = "Signup successful! Redirecting...";
    messageBox.style.color = "green";

    // 1 second baad redirect
    setTimeout(() => {
        window.location.href = "rewire.html";
    }, 1000);
});
