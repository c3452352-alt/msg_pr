from flask import (
    Flask, render_template, request,
    jsonify, session, redirect, url_for
)
import sqlite3
import json
import os
from datetime import datetime
from functools import wraps

app = Flask(__name__)

app.secret_key = os.environ.get(
    "SECRET_KEY",
    "local-development-secret-change-before-deployment"
)

ADMIN_PASSWORD = os.environ.get(
    "ADMIN_PASSWORD",
    "change-this-password"
)

DATABASE = "responses.db"


# DATABASE CONNECTION
def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


# CREATE DATABASE
def create_database():

    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS responses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            visitor_name TEXT NOT NULL,
            answers TEXT NOT NULL,
            submitted_at TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


create_database()


# HOME PAGE
@app.route("/")
def home():
    return render_template("index.html")


# SAVE VISITOR RESPONSE
@app.route("/save-response", methods=["POST"])
def save_response():

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    answers = data.get("answers", {})

    if not name:
        return jsonify({
            "success": False,
            "message": "Name is required"
        }), 400

    if not isinstance(answers, dict):
        return jsonify({
            "success": False,
            "message": "Invalid answers"
        }), 400

    if len(name) > 80 or len(json.dumps(answers)) > 10000:
        return jsonify({
            "success": False,
            "message": "Response is too large"
        }), 400

    conn = get_db()

    conn.execute("""
        INSERT INTO responses
        (visitor_name, answers, submitted_at)
        VALUES (?, ?, ?)
    """, (
        name,
        json.dumps(answers, ensure_ascii=False),
        datetime.now().strftime("%d-%m-%Y %I:%M %p")
    ))

    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "message": "Your answers have been saved!"
    })


# ADMIN LOGIN PROTECTION
def admin_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        if not session.get("admin"):
            return redirect(url_for("admin_login"))

        return function(*args, **kwargs)

    return wrapper


# ADMIN LOGIN
@app.route("/admin/login", methods=["GET", "POST"])
def admin_login():

    error = ""

    if request.method == "POST":

        password = request.form.get("password", "")

        if password == ADMIN_PASSWORD:

            session["admin"] = True

            return redirect(url_for("dashboard"))

        error = "Incorrect password!"

    return render_template(
        "admin_login.html",
        error=error
    )


# DASHBOARD
@app.route("/admin")
@admin_required
def dashboard():

    conn = get_db()

    responses = conn.execute("""
        SELECT * FROM responses
        ORDER BY id DESC
    """).fetchall()

    conn.close()

    return render_template(
        "dashboard.html",
        responses=responses,
        json=json
    )


# DELETE RESPONSE
@app.route("/admin/delete/<int:response_id>", methods=["POST"])
@admin_required
def delete_response(response_id):

    conn = get_db()

    conn.execute(
        "DELETE FROM responses WHERE id = ?",
        (response_id,)
    )

    conn.commit()
    conn.close()

    return redirect(url_for("dashboard"))


# LOGOUT
@app.route("/admin/logout")
@admin_required
def admin_logout():

    session.clear()

    return redirect(url_for("admin_login"))


if __name__ == "__main__":
    app.run(debug=True)