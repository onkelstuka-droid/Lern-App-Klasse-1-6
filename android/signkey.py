# Erzeugt den Signier-Schlüssel der Android-App aus einem geheimen Wort (GitHub-Geheimnis LERNAPP_SCHLUESSEL).
# Gleiches Wort -> immer genau derselbe Schlüssel und dasselbe Zertifikat -> neue App-Versionen lassen sich
# einfach drüber installieren (Daten bleiben). Das Wort selbst steht NIE im Projekt.
# Aufruf: LERNAPP_SCHLUESSEL=… KEYSTORE_PASS=… python3 signkey.py <ausgabe.p12>
import os, sys, hashlib, datetime
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.serialization import pkcs12, PrivateFormat

word = os.environ["LERNAPP_SCHLUESSEL"].strip()
if len(word) < 12:
    sys.exit("LERNAPP_SCHLUESSEL ist zu kurz (mindestens 12 Zeichen)")
seed = hashlib.scrypt(word.encode("utf-8"), salt=b"lernapp-signkey-v1", n=2 ** 15, r=8, p=1, maxmem=2 ** 26, dklen=48)
order = 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551  # Ordnung von P-256
key = ec.derive_private_key(int.from_bytes(seed, "big") % (order - 1) + 1, ec.SECP256R1())
name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "Lern-App"), x509.NameAttribute(NameOID.COUNTRY_NAME, "DE")])
serial = int.from_bytes(hashlib.sha256(seed + b"serial").digest()[:15], "big") | 1
cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key()).serial_number(serial)
        .not_valid_before(datetime.datetime(2026, 1, 1, tzinfo=datetime.timezone.utc))
        .not_valid_after(datetime.datetime(2076, 1, 1, tzinfo=datetime.timezone.utc))
        .sign(key, hashes.SHA256(), ecdsa_deterministic=True))
pw = os.environ["KEYSTORE_PASS"].encode()
enc = (PrivateFormat.PKCS12.encryption_builder().kdf_rounds(50000)
       .key_cert_algorithm(pkcs12.PBES.PBESv1SHA1And3KeyTripleDESCBC).hmac_hash(hashes.SHA1()).build(pw))
open(sys.argv[1], "wb").write(pkcs12.serialize_key_and_certificates(b"lernapp", key, cert, None, enc))
print("Zertifikat SHA-256:", cert.fingerprint(hashes.SHA256()).hex()[:16] + "…")
