import React, { useState, useEffect } from 'react';

interface PasswordEntry {
  id: string;
  site: string;
  username: string;
  encryptedData: string;
  iv: string;
}

const App: React.FC = () => {
  const [entries, setEntries] = useState<PasswordEntry[]>([]);
  const [masterPassword, setMasterPassword] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [site, setSite] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const deriveKey = async (password: string, salt: Uint8Array): Promise<CryptoKey> => {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']
    );
    return window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  };

  const getSalt = () => {
    let salt = localStorage.getItem('vault_salt');
    if (!salt) {
      const newSalt = window.crypto.getRandomValues(new Uint8Array(16));
      salt = btoa(String.fromCharCode(...newSalt));
      localStorage.setItem('vault_salt', salt);
    }
    return Uint8Array.from(atob(salt), c => c.charCodeAt(0));
  };

  const unlock = async () => {
    try {
      const salt = getSalt();
      await deriveKey(masterPassword, salt);
      setIsUnlocked(true);
      const saved = localStorage.getItem('vault_data');
      if (saved) setEntries(JSON.parse(saved));
    } catch (e) {
      alert("Invalid Master Password");
    }
  };

  const encrypt = async (text: string): Promise<{ encrypted: string, iv: string }> => {
    const salt = getSalt();
    const key = await deriveKey(masterPassword, salt);
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(text);
    const encrypted = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
    return {
      encrypted: btoa(String.fromCharCode(...new Uint8Array(encrypted))),
      iv: btoa(String.fromCharCode(...new Uint8Array(iv)))
    };
  };

  const decrypt = async (encryptedBase64: string, ivBase64: string): Promise<string> => {
    const salt = getSalt();
    const key = await deriveKey(masterPassword, salt);
    const encrypted = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0));
    const iv = Uint8Array.from(atob(ivBase64), c => c.charCodeAt(0));
    const decrypted = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, encrypted);
    return new TextDecoder().decode(decrypted);
  };

  const saveEntry = async () => {
    if (!site || !username || !password) return;
    const { encrypted, iv } = await encrypt(password);
    const newEntry: PasswordEntry = { id: Date.now().toString(), site, username, encryptedData: encrypted, iv };
    const updated = [...entries, newEntry];
    setEntries(updated);
    localStorage.setItem('vault_data', JSON.stringify(updated));
    setSite(''); setUsername(''); setPassword('');
  };

  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto p-6 mt-20">
        <h1 className="text-3xl font-bold mb-6 text-indigo-400">SecureVault</h1>
        <input type="password" className="w-full bg-slate-800 p-4 rounded-lg mb-4" placeholder="Enter Master Password" value={masterPassword} onChange={e => setMasterPassword(e.target.value)} />
        <button onClick={unlock} className="w-full bg-indigo-600 py-3 rounded-lg font-bold">Unlock Vault</button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8 text-indigo-400">SecureVault</h1>
      <div className="bg-slate-800 p-6 rounded-2xl shadow-xl mb-8">
        <input className="w-full bg-slate-700 p-3 rounded-lg mb-3" placeholder="Site" value={site} onChange={e => setSite(e.target.value)} />
        <input className="w-full bg-slate-700 p-3 rounded-lg mb-3" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
        <input type="password" className="w-full bg-slate-700 p-3 rounded-lg mb-4" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
        <button onClick={saveEntry} className="w-full bg-indigo-600 py-3 rounded-lg font-bold">Save Entry</button>
      </div>
      <div className="space-y-4">
        {entries.map(entry => (
          <EntryItem key={entry.id} entry={entry} decrypt={decrypt} />
        ))}
      </div>
    </div>
  );
};

const EntryItem: React.FC<{ entry: PasswordEntry, decrypt: (e: string, i: string) => Promise<string> }> = ({ entry, decrypt }) => {
  const [decrypted, setDecrypted] = useState<string | null>(null);
  return (
    <div className="bg-slate-800 p-4 rounded-xl flex justify-between items-center">
      <div>
        <p className="font-bold">{entry.site}</p>
        <p className="text-sm text-slate-400">{entry.username}</p>
        <p className="text-sm font-mono text-indigo-300">{decrypted || '••••••••'}</p>
      </div>
      <button onClick={async () => setDecrypted(decrypted ? null : await decrypt(entry.encryptedData, entry.iv))} className="text-indigo-400">👁️</button>
    </div>
  );
};

export default App;