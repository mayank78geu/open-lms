import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { Badge } from '../../../components/ui/Badge';
import { MarkdownRenderer } from '../../../components/ui/MarkdownRenderer';
import { listModules, createModule, deleteModule } from '../../../lib/api/modulesApi';
import {
  BookOpen,
  Plus,
  Trash2,
  Upload,
  Eye,
  FileText,
  AlertCircle,
} from 'lucide-react';

export function ModulesTab({ courseId }) {
  const [modules, setModules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [previewModule, setPreviewModule] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [orderIndex, setOrderIndex] = useState('1');
  const [startDate, setStartDate] = useState('');
  const [fileName, setFileName] = useState('');
  const [markdownContent, setMarkdownContent] = useState('');
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const mdFileInputRef = useRef(null);

  const fetchModules = async () => {
    if (!courseId) return;
    setIsLoading(true);
    try {
      const data = await listModules(courseId);
      setModules(data || []);
    } catch (err) {
      console.error('Failed to load modules:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchModules();
  }, [courseId]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setOrderIndex(String(modules.length + 1));
    setStartDate('');
    setFileName('');
    setMarkdownContent('');
    setShowLivePreview(false);
    setError('');
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const handleMarkdownFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.md') && !lowerName.endsWith('.markdown')) {
      setError('Please upload a valid Markdown file (.md or .markdown).');
      return;
    }

    try {
      const content = await file.text();
      if (!content.trim()) {
        setError('The uploaded Markdown file is empty.');
        return;
      }
      setFileName(file.name);
      setMarkdownContent(content);
      if (!title.trim()) {
        const derivedTitle = file.name
          .replace(/\.(md|markdown)$/i, '')
          .replace(/[-_]+/g, ' ')
          .trim();
        setTitle(derivedTitle);
      }
    } catch {
      setError('Failed to read the Markdown file.');
    }
  };

  const handleCreateModule = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Module title is required.');
      return;
    }
    if (!markdownContent.trim()) {
      setError('Please upload a Markdown document (.md) first.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await createModule(courseId, {
        title: title.trim(),
        description: description.trim() || null,
        fileName: fileName || null,
        markdownContent,
        orderIndex: orderIndex ? Number(orderIndex) : 0,
        startDate: startDate || null,
      });
      setIsAddModalOpen(false);
      await fetchModules();
    } catch (err) {
      setError(err.message || 'Failed to publish module');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (mod) => {
    if (!window.confirm(`Delete module "${mod.title}"?`)) return;
    try {
      await deleteModule(mod.moduleId);
      await fetchModules();
    } catch (err) {
      alert(err.message || 'Failed to delete module');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-ink-border p-6 shadow-soft space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-ink">Course Modules ({modules.length})</h3>
          <p className="text-xs text-ink-muted">
            Upload Markdown (.md) documents to structure course lessons and reading modules for students.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={Plus}
          onClick={handleOpenAddModal}
          className="font-bold text-xs"
        >
          Upload Module
        </Button>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-xs text-ink-muted">Loading modules...</div>
      ) : modules.length === 0 ? (
        <div className="p-8 text-center text-xs text-ink-muted bg-slate-50 rounded-xl border border-slate-100 space-y-2">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="font-semibold text-ink">No modules uploaded yet.</p>
          <p className="text-[11px] text-slate-400">
            Click &quot;Upload Module&quot; to publish a Markdown (.md) lesson for enrolled students.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {modules.map((mod, idx) => (
            <div
              key={mod.moduleId}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                  {mod.orderIndex || idx + 1}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-xs font-bold text-ink">{mod.title}</h4>
                    {mod.fileName && (
                      <Badge variant="default" size="xs">
                        {mod.fileName}
                      </Badge>
                    )}
                    {mod.startDate && mod.startDate > new Date().toISOString().slice(0, 10) && (
                      <Badge variant="warning" size="xs">
                        Scheduled: {mod.startDate}
                      </Badge>
                    )}
                  </div>
                  {mod.description && (
                    <p className="text-xs text-ink-muted mt-0.5">{mod.description}</p>
                  )}
                  <p className="text-[10px] text-slate-400 mt-1">
                    Uploaded {mod.createdAt ? new Date(mod.createdAt).toLocaleDateString() : 'Recently'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="xs"
                  icon={Eye}
                  onClick={() => setPreviewModule(mod)}
                >
                  Preview
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  icon={Trash2}
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  onClick={() => handleDelete(mod)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Module Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Upload Markdown Module"
        description="Upload a .md file to publish as a structured course module for students."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateModule} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Markdown File Picker */}
          <div className="p-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-ink">
                  {fileName ? `Selected: ${fileName}` : 'Select a Markdown (.md) file'}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {markdownContent
                    ? `${markdownContent.length.toLocaleString()} characters loaded`
                    : 'Supports headings, code blocks, tables, lists, and links.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={mdFileInputRef}
                type="file"
                accept=".md,.markdown,text/markdown"
                onChange={handleMarkdownFileUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="primary"
                size="xs"
                icon={Upload}
                onClick={() => mdFileInputRef.current?.click()}
              >
                {fileName ? 'Replace .md' : 'Choose .md File'}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3 space-y-1">
              <label className="text-xs font-semibold text-ink">Module Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Module 1: Data Structures Overview"
                className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink">Order #</label>
              <input
                type="number"
                min="0"
                value={orderIndex}
                onChange={(e) => setOrderIndex(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink">Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of what this module covers"
                className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink">
                Visible to Students From (Optional)
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-ink-border focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {markdownContent && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">Markdown Content</span>
                <button
                  type="button"
                  onClick={() => setShowLivePreview((prev) => !prev)}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  {showLivePreview ? 'Show Raw Markdown' : 'Preview Rendered'}
                </button>
              </div>

              {showLivePreview ? (
                <div className="p-4 rounded-xl border border-slate-200 bg-white max-h-60 overflow-y-auto">
                  <MarkdownRenderer content={markdownContent} />
                </div>
              ) : (
                <textarea
                  rows={6}
                  value={markdownContent}
                  onChange={(e) => setMarkdownContent(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-ink-border bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAddModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Publish Module
            </Button>
          </div>
        </form>
      </Modal>

      {/* Preview Published Module Modal */}
      <Modal
        isOpen={!!previewModule}
        onClose={() => setPreviewModule(null)}
        title={previewModule?.title || 'Module Preview'}
        description={previewModule?.description || previewModule?.fileName || ''}
        maxWidth="max-w-3xl"
      >
        <div className="pt-2 max-h-[65vh] overflow-y-auto pr-1">
          <MarkdownRenderer content={previewModule?.markdownContent} />
        </div>
      </Modal>
    </div>
  );
}
