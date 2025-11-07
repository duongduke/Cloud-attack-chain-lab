import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // States cho các test
  const [ssrfUrl, setSsrfUrl] = useState('');
  const [ssrfResult, setSsrfResult] = useState(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  
  const [command, setCommand] = useState('');
  const [commandResult, setCommandResult] = useState(null);
  
  const [systemInfo, setSystemInfo] = useState(null);
  const [dbInfo, setDbInfo] = useState(null);
  
  const [file, setFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);

  // Load users khi component mount
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await axios.get('/api/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  // ==================== VULNERABILITY TESTS ====================

  const testSSRF = async () => {
    if (!ssrfUrl) {
      alert('Vui lòng nhập URL');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.get(`/api/fetch?url=${encodeURIComponent(ssrfUrl)}`);
      setSsrfResult(response.data);
      console.log('SSRF Result:', response.data);
    } catch (error) {
      setSsrfResult({ error: error.response?.data?.error || error.message });
      console.error('SSRF Error:', error);
    }
    setLoading(false);
  };

  const testSQLInjection = async () => {
    if (!searchQuery) {
      alert('Vui lòng nhập query');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.get(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchResult(response.data);
      console.log('SQL Injection Result:', response.data);
    } catch (error) {
      setSearchResult({ error: error.response?.data?.error || error.message });
      console.error('SQL Injection Error:', error);
    }
    setLoading(false);
  };

  const testCommandExecution = async () => {
    if (!command) {
      alert('Vui lòng nhập command');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.post('/api/execute', { command });
      setCommandResult(response.data);
      console.log('Command Execution Result:', response.data);
    } catch (error) {
      setCommandResult({ error: error.response?.data?.error || error.message });
      console.error('Command Execution Error:', error);
    }
    setLoading(false);
  };

  const testSystemInfo = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/system-info');
      setSystemInfo(response.data);
      console.log('System Info:', response.data);
    } catch (error) {
      setSystemInfo({ error: error.response?.data?.error || error.message });
      console.error('System Info Error:', error);
    }
    setLoading(false);
  };

  const testDbInfo = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/db-info');
      setDbInfo(response.data);
      console.log('DB Info:', response.data);
    } catch (error) {
      setDbInfo({ error: error.response?.data?.error || error.message });
      console.error('DB Info Error:', error);
    }
    setLoading(false);
  };

  const testFileUpload = async () => {
    if (!file) {
      alert('Vui lòng chọn file');
      return;
    }
    
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setUploadResult(response.data);
      console.log('File Upload Result:', response.data);
    } catch (error) {
      setUploadResult({ error: error.response?.data?.error || error.message });
      console.error('File Upload Error:', error);
    }
    setLoading(false);
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // ==================== RENDER ====================

  return (
    <div className="App">
      <header className="App-header">
        <h1>🔒 Cloud Security Lab</h1>
        <p>Đồ án Pentest - SSRF & Container Security</p>
      </header>

      <main className="App-main">
        {/* Normal Users Section */}
        <section className="section">
          <h2>👥 Users Management</h2>
          <div className="users-grid">
            {users.map(user => (
              <div key={user.id} className="user-card">
                <h3>{user.name}</h3>
                <p>Email: {user.email}</p>
                <p>Role: {user.role}</p>
              </div>
            ))}
          </div>
          <button onClick={loadUsers} className="btn">Refresh Users</button>
        </section>

        {/* SSRF Testing Section */}
        <section className="section">
          <h2>🌐 SSRF Testing</h2>
          <div className="test-form">
            <input
              type="text"
              value={ssrfUrl}
              onChange={(e) => setSsrfUrl(e.target.value)}
              placeholder="http://169.254.169.254/latest/meta-data/"
              className="input"
            />
            <button onClick={testSSRF} className="btn" disabled={loading}>
              Test SSRF
            </button>
          </div>
          {ssrfResult && (
            <div className="result">
              <h3>Result:</h3>
              <pre>{JSON.stringify(ssrfResult, null, 2)}</pre>
            </div>
          )}
        </section>

        {/* SQL Injection Testing Section */}
        <section className="section">
          <h2>💉 SQL Injection Testing</h2>
          <div className="test-form">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="'; DROP TABLE users; --"
              className="input"
            />
            <button onClick={testSQLInjection} className="btn" disabled={loading}>
              Test SQL Injection
            </button>
          </div>
          {searchResult && (
            <div className="result">
              <h3>Result:</h3>
              <pre>{JSON.stringify(searchResult, null, 2)}</pre>
            </div>
          )}
        </section>

        {/* Command Execution Testing Section */}
        <section className="section">
          <h2>⚡ Command Execution Testing</h2>
          <div className="test-form">
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="ls -la"
              className="input"
            />
            <button onClick={testCommandExecution} className="btn" disabled={loading}>
              Execute Command
            </button>
          </div>
          {commandResult && (
            <div className="result">
              <h3>Result:</h3>
              <pre>{JSON.stringify(commandResult, null, 2)}</pre>
            </div>
          )}
        </section>

        {/* System Info Section */}
        <section className="section">
          <h2>🖥️ System Information</h2>
          <button onClick={testSystemInfo} className="btn" disabled={loading}>
            Get System Info
          </button>
          {systemInfo && (
            <div className="result">
              <h3>System Info:</h3>
              <pre>{JSON.stringify(systemInfo, null, 2)}</pre>
            </div>
          )}
        </section>

        {/* Database Info Section */}
        <section className="section">
          <h2>🗄️ Database Information</h2>
          <button onClick={testDbInfo} className="btn" disabled={loading}>
            Get DB Info
          </button>
          {dbInfo && (
            <div className="result">
              <h3>Database Info:</h3>
              <pre>{JSON.stringify(dbInfo, null, 2)}</pre>
            </div>
          )}
        </section>

        {/* File Upload Section */}
        <section className="section">
          <h2>📁 File Upload Testing</h2>
          <div className="test-form">
            <input
              type="file"
              onChange={handleFileChange}
              className="input"
            />
            <button onClick={testFileUpload} className="btn" disabled={loading}>
              Upload File
            </button>
          </div>
          {uploadResult && (
            <div className="result">
              <h3>Upload Result:</h3>
              <pre>{JSON.stringify(uploadResult, null, 2)}</pre>
            </div>
          )}
        </section>

        {/* Quick Test Buttons */}
        <section className="section">
          <h2>🚀 Quick Tests</h2>
          <div className="quick-tests">
            <button 
              onClick={() => setSsrfUrl('http://169.254.169.254/latest/meta-data/')} 
              className="btn-quick"
            >
              AWS Metadata
            </button>
            <button 
              onClick={() => setSearchQuery("'; DROP TABLE users; --")} 
              className="btn-quick"
            >
              SQL Drop Table
            </button>
            <button 
              onClick={() => setCommand('ls -la')} 
              className="btn-quick"
            >
              List Files
            </button>
            <button 
              onClick={() => setCommand('whoami')} 
              className="btn-quick"
            >
              Who Am I
            </button>
          </div>
        </section>
      </main>

      <footer className="App-footer">
        <p>⚠️ WARNING: This application contains intentional vulnerabilities for learning purposes!</p>
        <p>Do not deploy to production!</p>
      </footer>
    </div>
  );
}

export default App;
