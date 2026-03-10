import bcrypt

hash = "$2b$12$GA5A7TAy73udSBFJVEr5xuLR3bRdIHOjpnRJj89Z.64eqgnT4xfPG"
passwords = ["password123", "pass123", "admin123", "medassist123", "doctor123"]

for p in passwords:
    if bcrypt.checkpw(p.encode('utf-8'), hash.encode('utf-8')):
        print(f"MATCH FOUND: {p}")
        break
else:
    print("NO MATCH FOUND")
