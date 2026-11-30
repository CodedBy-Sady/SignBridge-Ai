import React, { useState, useEffect } from 'react';
import { X, Server, CheckCircle2, AlertCircle, RefreshCw, Wifi } from 'lucide-react';
import axios from 'axios';

export const ServerConfigModal = ({ isOpen, onClose }) => {
  const [serverUrl, setServerUrl] = useState('');
  const [status, setStatus] = useState(null); // 'checking' | 'success' | 'error' | null
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem('signbridge_backend_url') || 'http://192.168.0.115:5000';
      setServerUrl(saved);
      setStatus(null);
      setStatusMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    if (!serverUrl || !serverUrl.trim()) {
      setStatus('error');
      setStatusMsg('Please enter a valid server URL');
      return;
    }

    const clean = serverUrl.trim().replace(/\/+$/, '');
    setStatus('checking');
    setStatusMsg('Testing connection to backend...');

    try {
      const target = clean.endsWith('/api') ? `${clean}/health` : `${clean}/api/health`;
      const res = await axios.get(target, { timeout: 4000 });
      if (res.data && (res.data.status === 'healthy' || res.data.service)) {
        setStatus('success');
        setStatusMsg('Connected successfully! Backend is active.');
      } else {
        setStatus('success');
        setStatusMsg('Server reached successfully.');
      }
    } catch (err) {
      setStatus('error');
      setStatusMsg(`Unable to reach server (${err.message}). Check that laptop and phone are on the same Wi-Fi.`);
    }
  };

  const handleSave = () => {
    const clean = serverUrl.trim().replace(/\/+$/, '');
    localStorage.setItem('signbridge_backend_url', clean);
    onClose();
  };

  const handleResetDefault = () => {
    const def = 'http://192.168.0.115:5000';
    setServerUrl(def);
    localStorage.setItem('signbridge_backend_url', def);
    setStatus(null);
    setStatusMsg('Reset to default Wi-Fi address.');
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-5 animate-modal-entry text-left">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900">Backend Server Settings</h3>
              <p className="text-[11px] text-slate-500">Connect mobile APK to your computer's server</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info Box */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <Wifi className="w-4 h-4 text-emerald-600" />
            <span>Wi-Fi Network Pairing</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Ensure your mobile phone and laptop are connected to the <strong>same Wi-Fi router</strong>.
            Your laptop's current IP is: <code className="bg-white px-1.5 py-0.5 rounded border font-bold text-indigo-600">192.168.0.115</code>
          </p>
        </div>

        {/* Input Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Server Base URL
          </label>
          <input
            type="text"
            value={serverUrl}
            onChange={(e) => setServerUrl(e.target.value)}
            placeholder="http://192.168.0.115:5000"
            className="w-full px-4 py-3 text-sm font-mono rounded-2xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-900 outline-none transition-all"
          />
        </div>

        {/* Status Message */}
        {statusMsg && (
          <div className={`p-3 rounded-xl text-xs flex items-center gap-2.5 ${
            status === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : status === 'error'
              ? 'bg-rose-50 text-rose-800 border border-rose-200'
              : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
          }`}>
            {status === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
            {status === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
            {status === 'checking' && <RefreshCw className="w-4 h-4 animate-spin text-indigo-600 shrink-0" />}
            <span className="font-semibold">{statusMsg}</span>
          </div>
        )}

        {/* Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleTestConnection}
            className="flex-1 py-2.5 px-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Test Connection</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20 transition-all"
          >
            Save & Connect
          </button>
        </div>

        <div className="text-center pt-1">
          <button
            type="button"
            onClick={handleResetDefault}
            className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 underline"
          >
            Reset to default (192.168.0.115:5000)
          </button>
        </div>

      </div>
    </div>
  );
};

export default ServerConfigModal;
