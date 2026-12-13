import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { MarkdownRenderer } from '../../components/ui/MarkdownRenderer';
import { getCourse } from '../../lib/api/coursesApi';
import { listModules } from '../../lib/api/modulesApi';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FileText,
  User,
  Calendar,
} from 'lucide-react';

export function ModuleViewerPage() {
  const { courseId, moduleId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!courseId) return;
    setIsLoading(true);
    setError('');

    Promise.all([getCourse(courseId), listModules(courseId)])
      .then(([courseData, modulesData]) => {
        setCourse(courseData || null);
        setModules(modulesData || []);
      })
      .catch((err) => {
        console.error('Failed to load module:', err);
        setError(err.message || 'Failed to load module');
      })
      .finally(() => setIsLoading(false));
  }, [courseId, moduleId]);

  const currentIndex = modules.findIndex((m) => String(m.moduleId) === String(moduleId));
  const currentModule = currentIndex >= 0 ? modules[currentIndex] : null;
  const prevModule = currentIndex > 0 ? modules[currentIndex - 1] : null;
  const nextModule =
    currentIndex >= 0 && currentIndex < modules.length - 1 ? modules[currentIndex + 1] : null;

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-ink-border p-12 text-center shadow-soft">
        <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
        <p className="text-sm font-semibold text-ink">Loading module...</p>
      </div>
    );
  }

  if (error || !currentModule) {
    return (
      <div className="bg-white rounded-2xl border border-ink-border p-10 text-center shadow-soft space-y-3">
        <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
        <p className="text-sm font-bold text-ink">{error || 'Module not found'}</p>
        <Button
          variant="outline"
          size="sm"
          icon={ArrowLeft}
          onClick={() => navigate(`/student/classes/${courseId}?tab=Modules`)}
        >
          Back to Modules
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Back */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <Link to="/student/classes" className="hover:text-brand-600">
            My classes
          </Link>
          <span>/</span>
          <Link
            to={`/student/classes/${courseId}?tab=Modules`}
            className="hover:text-brand-600 font-semibold"
          >
            {course?.courseCode || 'Course'} Modules
          </Link>
          <span>/</span>
          <span className="text-ink font-semibold truncate max-w-[220px]">
            {currentModule.title}
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={ArrowLeft}
          onClick={() => navigate(`/student/classes/${courseId}?tab=Modules`)}
        >
          Back to Modules
        </Button>
      </div>

      {/* Module Header */}
      <div className="bg-white rounded-2xl border border-ink-border p-6 shadow-soft space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand" size="xs">
            Module {currentModule.orderIndex || currentIndex + 1}
          </Badge>
          {currentModule.fileName && (
            <span className="inline-flex items-center gap-1 text-xs text-ink-muted bg-slate-100 px-2.5 py-0.5 rounded-full">
              <FileText className="w-3 h-3" />
              {currentModule.fileName}
            </span>
          )}
        </div>

        <h1 className="text-2xl font-extrabold text-ink tracking-tight">
          {currentModule.title}
        </h1>

        {currentModule.description && (
          <p className="text-sm text-ink-muted">{currentModule.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            {currentModule.uploadedByName || 'Faculty'}
          </span>
          {currentModule.createdAt && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(currentModule.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      {/* Rendered Markdown Content */}
      <div className="bg-white rounded-2xl border border-ink-border p-6 sm:p-8 shadow-soft">
        <MarkdownRenderer content={currentModule.markdownContent} />
      </div>

      {/* Previous / Next Module Navigation */}
      {(prevModule || nextModule) && (
        <div className="flex items-center justify-between gap-4 pt-2">
          <div>
            {prevModule && (
              <Button
                variant="outline"
                size="sm"
                icon={ArrowLeft}
                onClick={() =>
                  navigate(`/student/classes/${courseId}/modules/${prevModule.moduleId}`)
                }
              >
                {prevModule.title}
              </Button>
            )}
          </div>
          <div>
            {nextModule && (
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  navigate(`/student/classes/${courseId}/modules/${nextModule.moduleId}`)
                }
              >
                <span className="inline-flex items-center gap-1.5">
                  {nextModule.title}
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
