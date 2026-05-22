"use client"

import { useState } from "react"
import { Building, Calendar, MapPin, Tag, Plus, CheckCircle2, Target } from "lucide-react"

export default function UploadOpportunityPage() {
  const [submitted, setSubmitted] = useState(false)
  
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    type: "internship",
    location: "",
    deadline: "",
    link: ""
  })

  const [skills, setSkills] = useState([{ name: "", weight: 50 }])
  const [projects, setProjects] = useState<string[]>([])
  const [projectInput, setProjectInput] = useState("")

  const handleAddSkill = () => {
    setSkills([...skills, { name: "", weight: 50 }])
  }

  const handleSkillChange = (index: number, field: string, value: string | number) => {
    const newSkills = [...skills]
    newSkills[index] = { ...newSkills[index], [field]: value }
    setSkills(newSkills)
  }

  const handleAddProject = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && projectInput.trim()) {
      e.preventDefault()
      setProjects([...projects, projectInput.trim().toLowerCase()])
      setProjectInput("")
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const newOpportunity = {
      ...formData,
      requiredSkills: skills.filter(s => s.name.trim() !== ""),
      projectsPreferred: projects
    }

    // In Phase 2, this will hit a POST /api/opportunities route to save to DB.
    // For now, we mock the submission.
    console.log("Mock DB Save:", newOpportunity)
    
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setFormData({ title: "", company: "", type: "internship", location: "", deadline: "", link: "" })
      setSkills([{ name: "", weight: 50 }])
      setProjects([])
    }, 3000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-12 pt-8 px-4">
      <div className="rounded-3xl border border-white/10 bg-black/60 p-8 shadow-2xl backdrop-blur-3xl bento-card">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs uppercase tracking-[0.28em] text-emerald-300">Admin Console</div>
        <h1 className="mt-5 text-4xl font-bold text-white tracking-tight">Upload Opportunity</h1>
        <p className="mt-4 max-w-2xl text-slate-400">Direct partnership portal. Opportunities submitted here will be routed to the Mirai Matching Engine to find the highest-readiness candidates.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="rounded-3xl border border-white/10 bg-black/40 p-8">
          <h2 className="text-xl font-bold text-white mb-6">Basic Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold">Title</label>
              <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" placeholder="e.g. Frontend Intern" />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold">Company / Organizer</label>
              <input required value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" placeholder="e.g. Vercel" />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold">Type</label>
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500">
                <option value="internship">Internship</option>
                <option value="hackathon">Hackathon</option>
                <option value="open-source">Open Source Program</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold">Location</label>
              <input required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" placeholder="e.g. Remote" />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold">Deadline</label>
              <input type="date" required value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold">Application Link</label>
              <input required type="url" value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" placeholder="https://..." />
            </div>
          </div>
        </div>

        {/* Matching Engine Criteria */}
        <div className="rounded-3xl border border-white/10 bg-black/40 p-8 border-l-4 border-l-indigo-500">
          <div className="flex items-center gap-3 mb-6">
            <Target className="h-6 w-6 text-indigo-400" />
            <h2 className="text-xl font-bold text-white">Matching Engine Criteria</h2>
          </div>
          <p className="text-sm text-slate-400 mb-6">These parameters determine which users see this opportunity on their dashboard.</p>
          
          <div className="space-y-6">
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold mb-3 block">Required Skills & Weights</label>
              <div className="space-y-3">
                {skills.map((skill, index) => (
                  <div key={index} className="flex gap-4">
                    <input value={skill.name} onChange={e => handleSkillChange(index, "name", e.target.value)} placeholder="e.g. React" className="flex-1 bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500" />
                    <div className="flex items-center gap-3 bg-[#0a0a0a] border border-white/10 rounded-xl px-4 w-48">
                      <span className="text-xs text-slate-500 uppercase tracking-wider">Weight</span>
                      <input type="number" min="1" max="100" value={skill.weight} onChange={e => handleSkillChange(index, "weight", parseInt(e.target.value))} className="w-full bg-transparent text-white focus:outline-none" />
                    </div>
                  </div>
                ))}
                <button type="button" onClick={handleAddSkill} className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 font-semibold mt-2">
                  <Plus className="h-4 w-4" /> Add Skill Requirement
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <label className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold mb-3 block">Preferred Project Experience</label>
              <input value={projectInput} onChange={e => setProjectInput(e.target.value)} onKeyDown={handleAddProject} placeholder="e.g. auth, api, frontend (Press Enter)" className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 mb-3" />
              <div className="flex flex-wrap gap-2">
                {projects.map((proj, i) => (
                  <span key={i} className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] text-indigo-300 flex items-center gap-2">
                    {proj}
                    <button type="button" onClick={() => setProjects(projects.filter((_, idx) => idx !== i))} className="hover:text-white">&times;</button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <button type="submit" disabled={submitted} className="w-full rounded-2xl bg-indigo-600 px-8 py-5 text-lg font-bold text-white hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3">
          {submitted ? <><CheckCircle2 className="h-6 w-6" /> Routed to Matching Engine</> : "Publish Opportunity"}
        </button>
      </form>
    </div>
  )
}
