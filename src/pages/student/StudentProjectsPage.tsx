import React, { useState } from 'react';
import {
  Calendar,
  Edit2,
  ExternalLink,
  Eye,
  FolderGit2,
  Github,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { ProjectItem } from '@/types';
import {
  FieldErrors,
  hasErrors,
  validateCommaSeparatedItems,
  validateFreeText,
  validateTitleText,
  validateUrl,
} from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { StudentLayout } from './StudentLayout';

export const StudentProjectsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, saveStudentProject, deleteStudentProject } = useDemoData();
  const { showToast } = useToast();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  const [formOpen, setFormOpen] = useState(false);
  const [viewProject, setViewProject] = useState<ProjectItem | null>(null);
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [technologiesText, setTechnologiesText] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [duration, setDuration] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [errors, setErrors] = useState<
    FieldErrors<'title' | 'description' | 'technologies' | 'duration' | 'githubUrl' | 'liveUrl'>
  >({});

  if (!student) return null;

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setTechnologiesText('React, TypeScript, Spring Boot');
    setGithubUrl('');
    setLiveUrl('');
    setDuration('Jan 2026 – Apr 2026');
    setImageUrl('');
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (p: ProjectItem) => {
    setEditing(p);
    setTitle(p.title);
    setDescription(p.description);
    setTechnologiesText(p.technologies.join(', '));
    setGithubUrl(p.githubUrl || '');
    setLiveUrl(p.liveUrl || '');
    setDuration(p.duration);
    setImageUrl(p.imageUrl || '');
    setErrors({});
    setFormOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors<
      'title' | 'description' | 'technologies' | 'duration' | 'githubUrl' | 'liveUrl'
    > = {
      title: validateTitleText(title, 'Project title', { minLength: 2, maxLength: 120 }),
      description: validateFreeText(description, 'Description', {
        minLength: 5,
        maxLength: 1500,
      }),
      technologies: validateCommaSeparatedItems(technologiesText, 'Technologies', {
        required: false,
        allowTechSymbols: true,
      }),
      duration: validateTitleText(duration, 'Duration', {
        required: false,
        minLength: 2,
        maxLength: 60,
      }),
      githubUrl: validateUrl(githubUrl, 'GitHub URL', false),
      liveUrl: validateUrl(liveUrl, 'Live Demo URL', false),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      const firstErr = Object.values(nextErrors).find(Boolean);
      showToast('Please fix project details', 'warning', firstErr);
      return;
    }
    const technologies = technologiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    saveStudentProject(student.id, {
      id: editing?.id,
      title: title.trim(),
      description: description.trim(),
      technologies,
      githubUrl: githubUrl.trim() || undefined,
      liveUrl: liveUrl.trim() || undefined,
      duration: duration.trim() || '2026',
      imageUrl: imageUrl || undefined,
    });
    setFormOpen(false);
    showToast(editing ? 'Project updated' : 'Project added', 'success');
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Academic &amp; Engineering Projects
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              Document project architecture, tech stack, repository links, and optional project thumbnails.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Project
          </Button>
        </div>

        {student.projects.length === 0 ? (
          <Card>
            <EmptyState
              icon={<FolderGit2 className="h-6 w-6" />}
              title="No projects added yet"
              message="Add engineering projects so faculty and recruiters can review your practical work."
              action={
                <Button variant="primary" size="sm" onClick={openAdd}>
                  <Plus className="h-4 w-4" /> Add First Project
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {student.projects.map((proj) => (
              <Card key={proj.id} padding="none" className="flex flex-col overflow-hidden">
                {proj.imageUrl && (
                  <img
                    src={proj.imageUrl}
                    alt={proj.title}
                    className="aspect-[16/9] w-full border-b border-[#E2E7EE] object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#14264B]">{proj.title}</h3>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#667085]">
                      <Calendar className="h-3 w-3" /> {proj.duration}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#667085]">
                    {proj.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {proj.technologies.map((tech) => (
                      <Badge key={tech} tone="brand">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E7EE] pt-4 mt-4">
                    <div className="flex items-center gap-3 text-xs font-semibold">
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#202B3C] hover:text-[#075A96]"
                        >
                          <Github className="h-3.5 w-3.5" /> GitHub
                        </a>
                      )}
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#075A96] hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Live Demo
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="xs" onClick={() => setViewProject(proj)}>
                        <Eye className="h-3.5 w-3.5" /> View
                      </Button>
                      <Button variant="ghost" size="xs" onClick={() => openEdit(proj)}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="xs" onClick={() => setDeleteTarget(proj)}>
                        <Trash2 className="h-3.5 w-3.5 text-[#D64545]" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Project' : 'Add Engineering Project'}
        size="md"
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-[#202B3C]">Project Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                const val = e.target.value;
                setTitle(val);
                setErrors((prev) => ({
                  ...prev,
                  title: val
                    ? validateTitleText(val, 'Project title', { minLength: 2, maxLength: 120 })
                    : undefined,
                }));
              }}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                errors.title
              )}`}
            />
            <FieldError message={errors.title} />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#202B3C]">Description</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => {
                const val = e.target.value;
                setDescription(val);
                setErrors((prev) => ({
                  ...prev,
                  description: val
                    ? validateFreeText(val, 'Description', { minLength: 5, maxLength: 1500 })
                    : undefined,
                }));
              }}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                errors.description
              )}`}
            />
            <FieldError message={errors.description} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[13px] font-semibold text-[#202B3C]">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                value={technologiesText}
                onChange={(e) => {
                  const val = e.target.value;
                  setTechnologiesText(val);
                  setErrors((prev) => ({
                    ...prev,
                    technologies: validateCommaSeparatedItems(val, 'Technologies', {
                      required: false,
                      allowTechSymbols: true,
                    }),
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.technologies
                )}`}
              />
              <FieldError message={errors.technologies} />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#202B3C]">Duration</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => {
                  const val = e.target.value;
                  setDuration(val);
                  setErrors((prev) => ({
                    ...prev,
                    duration: val.trim()
                      ? validateTitleText(val, 'Duration', {
                          required: false,
                          minLength: 2,
                          maxLength: 60,
                        })
                      : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.duration
                )}`}
              />
              <FieldError message={errors.duration} />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#202B3C]">GitHub URL</label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setGithubUrl(val);
                  setErrors((prev) => ({
                    ...prev,
                    githubUrl: val.trim() ? validateUrl(val, 'GitHub URL', false) : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.githubUrl
                )}`}
              />
              <FieldError message={errors.githubUrl} />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#202B3C]">
                Live Demo URL
              </label>
              <input
                type="url"
                value={liveUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setLiveUrl(val);
                  setErrors((prev) => ({
                    ...prev,
                    liveUrl: val.trim() ? validateUrl(val, 'Live Demo URL', false) : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.liveUrl
                )}`}
              />
              <FieldError message={errors.liveUrl} />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#202B3C]">
              Project Thumbnail (optional)
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#E2E7EE] bg-[#F4F6F9] px-3 py-2 text-xs font-semibold text-[#202B3C] hover:bg-slate-100">
                <Upload className="h-4 w-4 text-[#075A96]" />
                <span>{imageUrl ? 'Replace Thumbnail' : 'Upload Project Screenshot'}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="text-xs font-semibold text-[#D64545] hover:underline"
                >
                  Remove Thumbnail
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editing ? 'Save Project' : 'Create Project'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(viewProject)}
        onClose={() => setViewProject(null)}
        title={viewProject?.title || ''}
        subtitle={viewProject?.duration}
        size="lg"
        footer={
          <Button variant="primary" size="sm" onClick={() => setViewProject(null)}>
            Close
          </Button>
        }
      >
        {viewProject && (
          <div className="space-y-4">
            {viewProject.imageUrl && (
              <img
                src={viewProject.imageUrl}
                alt={viewProject.title}
                className="max-h-72 w-full rounded-xl border border-[#E2E7EE] object-cover"
              />
            )}
            <p className="text-sm leading-relaxed text-[#202B3C]">{viewProject.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {viewProject.technologies.map((t) => (
                <Badge key={t} tone="brand">
                  {t}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-semibold">
              {viewProject.githubUrl && (
                <a
                  href={viewProject.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#14264B] hover:underline"
                >
                  <Github className="h-4 w-4" /> {viewProject.githubUrl}
                </a>
              )}
              {viewProject.liveUrl && (
                <a
                  href={viewProject.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#075A96] hover:underline"
                >
                  <ExternalLink className="h-4 w-4" /> {viewProject.liveUrl}
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteStudentProject(student.id, deleteTarget.id);
            showToast('Project removed', 'info', deleteTarget.title);
          }
        }}
        title="Delete Project"
        description={`Are you sure you want to remove "${deleteTarget?.title}"?`}
        confirmLabel="Delete Project"
      />
    </StudentLayout>
  );
};
