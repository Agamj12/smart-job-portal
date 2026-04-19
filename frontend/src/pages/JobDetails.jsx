import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/authContext';
import { MapPin, Briefcase, DollarSign, Upload, FileUser, CheckCircle, AlertCircle } from 'lucide-react';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resume, setResume] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data);
        if (user && user.role === 'seeker') {
          const res = await api.get('/applications/my-applications');
          const hasApplied = res.data.some(app => app.jobId._id === id);
          setApplied(hasApplied);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, user]);

  const handleResumeUpload = (e) => {
    setResume(e.target.files[0]);
    setAnalysisResult(null);
  };

  const handleAnalyzeAndApply = async () => {
    if (!resume) return alert('Please upload a resume');
    
    try {
      setAnalyzing(true);
      const formData = new FormData();
      formData.append('resume', resume);
      formData.append('jobDescription', job.description);

      const { data } = await api.post('/resume-analyze/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setAnalysisResult(data);
      setAnalyzing(false);
    } catch (error) {
      console.error(error);
      setAnalyzing(false);
      alert('Error analyzing resume');
    }
  };

  const handleFinalApply = async () => {
    try {
      setApplying(true);
      await api.post('/applications/apply', {
        jobId: job._id,
        resume: analysisResult ? analysisResult.resumeUrl : 'default-url',
        matchScore: analysisResult ? analysisResult.matchPercentage : 0
      });
      setApplied(true);
      alert('Application submitted successfully!');
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Error applying');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="text-center py-12">Loading...</div>;
  if (!job) return <div className="text-center py-12">Job not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white capitalize">{job.title}</h1>
            <p className="text-xl text-blue-600 dark:text-blue-400 font-medium capitalize mt-1">{job.company}</p>
          </div>
          {user?.role === 'seeker' && !applied && (
            <div className="flex bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 px-4 py-2 rounded-lg font-medium border border-blue-100 dark:border-blue-800">
              Score match expected
            </div>
          )}
          {applied && (
            <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-4 py-2 rounded-lg font-bold border border-green-200 dark:border-green-800">
              <CheckCircle size={20} /> Applied Successfully
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-6 mb-8 text-sm font-medium text-gray-600 dark:text-gray-300">
          <div className="flex items-center gap-2"><MapPin size={18} className="text-gray-400"/> {job.location}</div>
          <div className="flex items-center gap-2"><Briefcase size={18} className="text-gray-400"/> Full-time</div>
          {job.salary && <div className="flex items-center gap-2"><DollarSign size={18} className="text-gray-400"/> {job.salary}</div>}
        </div>

        <div className="prose dark:prose-invert max-w-none mb-8">
          <h3 className="text-lg font-bold">Job Description</h3>
          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{job.description}</p>
        </div>

        <div>
          <h3 className="text-lg font-bold mb-3">Required Skills</h3>
          <div className="flex flex-wrap gap-2">
            {job.skillsRequired.map((skill, idx) => (
              <span key={idx} className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-3 py-1 rounded-full text-sm font-semibold">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {user?.role === 'seeker' && !applied && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
          <h2 className="text-2xl font-bold border-b border-gray-100 dark:border-gray-700 pb-4">Apply & Analyze Resume</h2>
          
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="flex-1 w-full space-y-4">
              <label className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer group">
                <Upload size={32} className="mb-3 text-gray-400 group-hover:text-blue-500 transition-colors" />
                <span className="font-medium">{resume ? resume.name : 'Upload your PDF resume'}</span>
                <input type="file" accept=".pdf" className="hidden" onChange={handleResumeUpload} />
              </label>

              {!analysisResult ? (
                <button 
                  onClick={handleAnalyzeAndApply}
                  disabled={!resume || analyzing}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                >
                  {analyzing ? 'Analyzing with AI...' : '1. Analyze ATS Score'}
                </button>
              ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-100 dark:border-blue-800 p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white">Analysis Results</h4>
                      <div className={`text-2xl font-extrabold ${analysisResult.matchPercentage >= 70 ? 'text-green-500' : analysisResult.matchPercentage >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                        {analysisResult.matchPercentage}% Match
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <strong className="text-sm text-gray-700 dark:text-gray-300">Found Skills: </strong>
                        <span className="text-sm font-medium text-green-600 dark:text-green-400">{analysisResult.skills.join(', ') || 'None found'}</span>
                      </div>
                      {analysisResult.missingSkills.length > 0 && (
                         <div>
                          <strong className="text-sm text-gray-700 dark:text-gray-300">Missing Skills: </strong>
                          <span className="text-sm font-medium text-red-500">{analysisResult.missingSkills.join(', ')}</span>
                        </div>
                      )}
                      
                      {analysisResult.suggestions.length > 0 && (
                        <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400 rounded-lg text-sm flex gap-2 items-start">
                           <AlertCircle size={16} className="mt-0.5 shrink-0" />
                           <div>
                             {analysisResult.suggestions.map((s, i) => <p key={i}>{s}</p>)}
                           </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <button 
                    onClick={handleFinalApply}
                    disabled={applying}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-colors shadow-sm"
                  >
                    {applying ? 'Applying...' : '2. Submit Application'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {!user && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold mb-4">Ready to Apply?</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Create an account or login to analyze your resume and apply for this position.</p>
          <div className="flex gap-4 justify-center">
            <button onClick={() => navigate('/login')} className="px-6 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">Login</button>
            <button onClick={() => navigate('/register')} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-sm">Sign Up</button>
          </div>
        </div>
      )}
    </div>
  );
}
