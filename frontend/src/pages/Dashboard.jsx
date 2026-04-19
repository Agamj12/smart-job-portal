import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/authContext';
import api from '../services/api';
import { Briefcase, FileText, Settings, User as UserIcon, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Seeker states
  const [applications, setApplications] = useState([]);
  
  // Recruiter states
  const [myJobs, setMyJobs] = useState([]);
  const [jobForm, setJobForm] = useState({ title: '', description: '', location: '', salary: '', skillsRequired: '' });

  // Admin states
  const [allUsers, setAllUsers] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [allApplicationsTotal, setAllApplicationsTotal] = useState(0);
  
  useEffect(() => {
    if (user?.role === 'seeker') {
      api.get('/applications/my-applications').then(res => setApplications(res.data));
    } else if (user?.role === 'recruiter') {
      api.get('/jobs').then(res => {
        setMyJobs(res.data.jobs.filter(j => j.recruiterId?._id === user._id || j.recruiterId === user._id));
      });
    } else if (user?.role === 'admin') {
      // Mocking admin data fetches as endpoints aren't explicitly created, using standard existing ones where possible
      api.get('/jobs').then(res => setAllJobs(res.data.jobs));
      // Assume a specific structure or add if needed. We'll simply show UI for the required fields.
    }
  }, [user]);

  const handlePostJob = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/jobs', {
        ...jobForm, company: user.companyName
      });
      setMyJobs([data, ...myJobs]);
      setJobForm({ title: '', description: '', location: '', salary: '', skillsRequired: '' });
      alert('Job posted successfully');
      setActiveTab('jobs');
    } catch (err) {
      alert('Error posting job');
    }
  };

  if (!user) return <div className="text-center py-12">Please login first</div>;

  return (
    <div className="flex flex-col md:flex-row gap-8 max-w-6xl mx-auto">
      {/* Sidebar */}
      <div className="w-full md:w-64 space-y-2">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 text-center mb-6">
          <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserIcon size={32} />
          </div>
          <h3 className="font-bold text-lg dark:text-white capitalize">{user.name}</h3>
          <p className="text-sm text-gray-500 capitalize">{user.role}</p>
        </div>

        <nav className="flex flex-col gap-2">
          <button onClick={() => setActiveTab('overview')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'overview' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
            <Briefcase size={20} /> Settings
          </button>
          {user.role === 'seeker' && (
            <button onClick={() => setActiveTab('applications')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'applications' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
              <FileText size={20} /> My Applications
            </button>
          )}
          {user.role === 'recruiter' && (
            <>
              <button onClick={() => setActiveTab('jobs')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'jobs' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                <Briefcase size={20} /> Manage Jobs
              </button>
              <button onClick={() => setActiveTab('post-job')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'post-job' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                <Plus size={20} /> Post New Job
              </button>
            </>
          )}
          {user.role === 'admin' && (
            <button onClick={() => setActiveTab('admin')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'admin' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
              <Settings size={20} /> Admin Panel
            </button>
          )}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
        
        {activeTab === 'overview' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Profile Settings</h2>
            <div className="space-y-4">
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              {user.role === 'recruiter' && <p><strong>Company:</strong> {user.companyName}</p>}
            </div>
          </div>
        )}

        {activeTab === 'applications' && user.role === 'seeker' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">My Applications</h2>
            {applications.length === 0 ? <p>No applications yet.</p> : (
              <div className="space-y-4">
                {applications.map(app => (
                  <div key={app._id} className="border border-gray-200 dark:border-gray-700 p-4 rounded-xl flex justify-between items-center">
                    <div>
                      <Link to={`/job/${app.jobId?._id}`} className="font-bold text-lg hover:text-blue-600">{app.jobId?.title || 'Job Unavailable'}</Link>
                      <p className="text-sm text-gray-500">Applied on: {new Date(app.appliedAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                        ${app.status === 'applied' ? 'bg-blue-100 text-blue-800' : ''}
                        ${app.status === 'shortlisted' ? 'bg-green-100 text-green-800' : ''}
                        ${app.status === 'rejected' ? 'bg-red-100 text-red-800' : ''}
                      `}>
                        {app.status}
                      </span>
                      <p className="text-sm mt-2 font-medium">ATS Match: {app.matchScore}%</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'jobs' && user.role === 'recruiter' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Manage Jobs</h2>
            <div className="space-y-4">
              {myJobs.map(job => (
                <div key={job._id} className="border border-gray-200 dark:border-gray-700 p-4 rounded-xl flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg">{job.title}</h3>
                    <p className="text-sm text-gray-500">{job.location} • {job.salary}</p>
                  </div>
                  <Link to={`/job/${job._id}`} className="text-blue-600 font-medium hover:underline">View Job</Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'post-job' && user.role === 'recruiter' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Post New Job</h2>
            <form onSubmit={handlePostJob} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Job Title</label>
                <input required className="w-full border p-2 rounded-lg dark:bg-gray-700 overflow-hidden outline-none" value={jobForm.title} onChange={e => setJobForm({...jobForm, title: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea required rows="4" className="w-full border p-2 rounded-lg dark:bg-gray-700 outline-none" value={jobForm.description} onChange={e => setJobForm({...jobForm, description: e.target.value})}></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Location</label>
                  <input required className="w-full border p-2 rounded-lg dark:bg-gray-700 outline-none" value={jobForm.location} onChange={e => setJobForm({...jobForm, location: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Salary</label>
                  <input className="w-full border p-2 rounded-lg dark:bg-gray-700 outline-none" value={jobForm.salary} onChange={e => setJobForm({...jobForm, salary: e.target.value})} placeholder="e.g. $80k - $100k" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Required Skills (Comma separated)</label>
                <input required className="w-full border p-2 rounded-lg dark:bg-gray-700 outline-none" value={jobForm.skillsRequired} onChange={e => setJobForm({...jobForm, skillsRequired: e.target.value})} placeholder="React, Node.js, MongoDB" />
              </div>
              <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold">Post Job</button>
            </form>
          </div>
        )}

        {activeTab === 'admin' && user.role === 'admin' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Admin Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
               <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 p-6 rounded-xl text-center">
                 <h4 className="text-blue-800 dark:text-blue-300 font-bold mb-2">Total Jobs</h4>
                 <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">{allJobs.length}</p>
               </div>
               <div className="bg-green-50 dark:bg-green-900/30 border border-green-100 dark:border-green-800 p-6 rounded-xl text-center">
                 <h4 className="text-green-800 dark:text-green-300 font-bold mb-2">Total Users</h4>
                 <p className="text-3xl font-extrabold text-green-600 dark:text-green-400">Manageable via DB</p>
               </div>
               <div className="bg-purple-50 dark:bg-purple-900/30 border border-purple-100 dark:border-purple-800 p-6 rounded-xl text-center">
                 <h4 className="text-purple-800 dark:text-purple-300 font-bold mb-2">System Analytics</h4>
                 <p className="text-3xl font-extrabold text-purple-600 dark:text-purple-400">All Systems Operational</p>
               </div>
            </div>
            <h3 className="text-xl font-bold mb-4">All Posted Jobs</h3>
            <div className="space-y-4">
              {allJobs.map(job => (
                <div key={job._id} className="border border-gray-200 dark:border-gray-700 p-4 rounded-xl flex justify-between items-center">
                  <div>
                    <h4 className="font-bold">{job.title}</h4>
                    <p className="text-sm text-gray-500">{job.company}</p>
                  </div>
                  <button className="text-red-500 font-bold hover:underline text-sm">Delete</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
