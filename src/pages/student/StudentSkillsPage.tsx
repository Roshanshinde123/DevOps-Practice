import React, { useState } from 'react';
import { Code2, Edit2, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { SkillCategory, SkillItem } from '@/types';
import { validateSkillName } from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { StudentLayout } from './StudentLayout';

const CATEGORIES: SkillCategory[] = [
  'Programming',
  'Frontend',
  'Backend',
  'Database',
  'AI/ML',
  'Tools',
  'Soft Skills',
];

export const StudentSkillsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, saveStudentSkill, deleteStudentSkill } = useDemoData();
  const { showToast } = useToast();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | SkillCategory>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SkillItem | null>(null);

  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [proficiency, setProficiency] = useState<SkillItem['proficiency']>('Intermediate');

  if (!student) return null;

  const filtered =
    selectedCategory === 'ALL'
      ? student.skills
      : student.skills.filter((s) => s.category === selectedCategory);

  const openAdd = () => {
    setEditingSkill(null);
    setName('');
    setNameError(undefined);
    setCategory('Programming');
    setProficiency('Intermediate');
    setModalOpen(true);
  };

  const openEdit = (skill: SkillItem) => {
    setEditingSkill(skill);
    setName(skill.name);
    setNameError(undefined);
    setCategory(skill.category);
    setProficiency(skill.proficiency);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateSkillName(name);
    setNameError(err);
    if (err) {
      showToast('Invalid skill name', 'warning', err);
      return;
    }
    saveStudentSkill(student.id, {
      id: editingSkill?.id,
      name: name.trim(),
      category,
      proficiency,
    });
    setModalOpen(false);
    showToast(editingSkill ? 'Skill updated' : 'Skill added', 'success');
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Skills &amp; Proficiency
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              Organize programming languages, frameworks, tools, and soft skills for recruiter search.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Skill
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategory === 'ALL'
                ? 'bg-[#14264B] text-white'
                : 'border border-[#E2E7EE] bg-white text-[#667085] hover:bg-[#F4F6F9]'
            }`}
          >
            All ({student.skills.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = student.skills.filter((s) => s.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-[#075A96] text-white'
                    : 'border border-[#E2E7EE] bg-white text-[#667085] hover:bg-[#F4F6F9]'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Code2 className="h-6 w-6" />}
              title="No skills in this category"
              message="Add technical or soft skills to strengthen your placement profile."
              action={
                <Button variant="primary" size="sm" onClick={openAdd}>
                  <Plus className="h-4 w-4" /> Add First Skill
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((skill) => (
              <Card key={skill.id} padding="sm" className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#14264B]">{skill.name}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge tone="brand">{skill.category}</Badge>
                    <Badge
                      tone={
                        skill.proficiency === 'Advanced'
                          ? 'success'
                          : skill.proficiency === 'Intermediate'
                            ? 'navy'
                            : 'neutral'
                      }
                    >
                      {skill.proficiency}
                    </Badge>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(skill)}
                    aria-label={`Edit ${skill.name}`}
                    className="rounded-lg p-1.5 text-[#667085] hover:bg-[#F4F6F9] hover:text-[#075A96]"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(skill)}
                    aria-label={`Delete ${skill.name}`}
                    className="rounded-lg p-1.5 text-[#667085] hover:bg-[#FDECEC] hover:text-[#D64545]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSkill ? 'Edit Skill' : 'Add New Skill'}
        size="sm"
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-[#202B3C]">Skill Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                setNameError(val ? validateSkillName(val) : undefined);
              }}
              placeholder="e.g., Kubernetes, React, Spring Boot"
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                nameError
              )}`}
            />
            <FieldError message={nameError} />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#202B3C]">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
              className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#202B3C]">
              Proficiency Level
            </label>
            <select
              value={proficiency}
              onChange={(e) => setProficiency(e.target.value as SkillItem['proficiency'])}
              className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editingSkill ? 'Update Skill' : 'Add Skill'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteStudentSkill(student.id, deleteTarget.id);
            showToast('Skill deleted', 'info', deleteTarget.name);
          }
        }}
        title="Delete Skill"
        description={`Remove "${deleteTarget?.name}" from your student skills list?`}
        confirmLabel="Delete"
      />
    </StudentLayout>
  );
};
