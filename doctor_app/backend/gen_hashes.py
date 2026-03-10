import bcrypt

def generate():
    pwd_list = ['doctor123', 'patient123']
    results = {}
    for pwd in pwd_list:
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(pwd.encode('utf-8'), salt).decode('utf-8')
        results[pwd] = hashed
    
    with open('final_hashes.txt', 'w') as f:
        for pwd, hashed in results.items():
            f.write(f"{pwd}:{hashed}\n")
    print("Hashes written to final_hashes.txt")

if __name__ == "__main__":
    generate()
