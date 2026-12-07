import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { sanitizeSingleLine } from '../utils/security';

interface TagInputProps {
  tags: string[];
  onChange: (nextTags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  label?: string;
}

export const TagInput: React.FC<TagInputProps> = ({
  tags,
  onChange,
  placeholder = 'Add tag...',
  maxTags = 12,
  label = 'Tag input',
}) => {
  const [draft, setDraft] = useState('');

  const addTag = () => {
    const clean = sanitizeSingleLine(draft, 30).toLowerCase();
    if (!clean || tags.includes(clean) || tags.length >= maxTags) {
      setDraft('');
      return;
    }
    onChange([...tags, clean]);
    setDraft('');
  };

  return (
    <div>
      <div className="flex gap-2" style={{ marginBottom: tags.length > 0 ? 8 : 0 }}>
        <input
          className="input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder={placeholder}
          aria-label={label}
        />
        <button type="button" className="btn btn-secondary btn-sm" onClick={addTag}>
          <Plus size={14} /> Add
        </button>
      </div>
      {tags.length > 0 && (
        <div className="flex wrap gap-1">
          {tags.map((tag) => (
            <span key={tag} className="badge badge-neutral">
              #{tag}
              <button
                type="button"
                onClick={() => onChange(tags.filter((t) => t !== tag))}
                aria-label={`Remove tag ${tag}`}
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  display: 'inline-flex',
                }}
              >
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
