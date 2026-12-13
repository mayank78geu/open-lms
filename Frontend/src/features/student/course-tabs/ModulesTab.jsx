import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../../components/ui/Badge';
import { listModules } from '../../../lib/api/modulesApi';
import { BookOpen, FileText, ChevronRight } from 'lucide-react';

export function ModulesTab({ course, courseId }) {
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const cId = courseId || course?.courseId || course?.id;

  useEffect(() => {
    if (!cId) return;
    setIsLoading(true);
    listModules(cId)
      .then((data) => setModules(data || []))
      .catch((err) => console.error('Failed to load modules:', err))
      .finally(() => setIsLoading(false));
  }, [cId]);

  return (
    <div className="bg-white rounded-2xl border border-ink-border p-6 shadow-soft space-y-4">
      <div>
        <h3 className="text-base font-bold text-ink">Course Modules ({modules.length})</h3>
        <p className="text-xs text-ink-muted">
          Select a module below to open and read its Markdown lesson content.
        </p>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-xs text-ink-muted">Loading modules...</div>
      ) : modules.length === 0 ? (
        <div className="p-8 text-center text-xs text-ink-muted bg-slate-50 rounded-xl border border-slate-100 space-y-2">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="font-semibold text-ink">No modules published yet.</p>
          <p className="text-[11px] text-slate-400">
            Your instructor has not uploaded any Markdown modules for this course yet.
          </p>
        </div>
      ) : (
        <div className="space-y-3 pt-1">
          {modules.map((mod, idx) => (
            <button
              key={mod.moduleId}
              type="button"
              onClick={() => navigate(`/student/classes/${cId}/modules/${mod.moduleId}`)}
              className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-brand-400 hover:bg-brand-50/20 bg-white flex items-center justify-between gap-4 transition-all group"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 group-hover:bg-brand-600 group-hover:text-white flex items-center justify-center shrink-0 font-bold text-sm transition-colors">
                  {mod.orderIndex || idx + 1}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-ink group-hover:text-brand-700 transition-colors">
                      {mod.title}
                    </h4>
                    {mod.fileName && (
                      <Badge variant="default" size="xs">
                        <span className="inline-flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          {mod.fileName}
                        </span>
                      </Badge>
                    )}
                  </div>
                  {mod.description && (
                    <p className="text-xs text-ink-muted mt-0.5 line-clamp-2">
                      {mod.description}
                    </p>
                  )}
                  <p className="text-[10px] text-slate-400 mt-1">
                    Uploaded by {mod.uploadedByName || 'Faculty'} ·{' '}
                    {mod.createdAt ? new Date(mod.createdAt).toLocaleDateString() : 'Recent'}
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 shrink-0">
                <span>Open</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
