import React, { useState } from 'react';
import { Input, Select } from './ui';
import { Button } from './ui';
import { Card } from './ui';
import { ProgressBar } from './ui';
import { ToneOption, AudienceOption, LanguageOption } from '@/lib/types';

interface InputFormProps {
  onGenerate: (data: FormData) => void;
  isGenerating: boolean;
  progress: number;
}

export interface FormData {
  topic: string;
  tone: ToneOption;
  targetAudience: AudienceOption;
  language: LanguageOption;
}

export const InputForm: React.FC<InputFormProps> = ({ onGenerate, isGenerating, progress }) => {
  const [formData, setFormData] = useState<FormData>({
    topic: '',
    tone: 'professional',
    targetAudience: 'entrepreneurs',
    language: 'English',
  });

  const [errors, setErrors] = useState<{ topic?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.topic.trim()) {
      setErrors({ topic: 'Topic is required' });
      return;
    }

    setErrors({});
    onGenerate(formData);
  };

  const toneOptions = [
    { value: 'professional', label: 'Professional' },
    { value: 'friendly', label: 'Friendly' },
    { value: 'motivational', label: 'Motivational' },
    { value: 'educational', label: 'Educational' },
  ];

  const audienceOptions = [
    { value: 'entrepreneurs', label: 'Entrepreneurs' },
    { value: 'students', label: 'Students' },
    { value: 'beginners', label: 'Beginners' },
    { value: 'experts', label: 'Experts' },
  ];

  const languageOptions = [
    { value: 'English', label: 'English' },
    { value: 'Spanish', label: 'Spanish' },
    { value: 'French', label: 'French' },
    { value: 'German', label: 'German' },
  ];

  return (
    <div className="min-h-[500px] flex items-center justify-center py-3xl">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-xl">
          <h1 className="text-hero mb-md text-neutral-900">
            Transform Your Ideas into Complete eBooks
          </h1>
          <p className="text-large text-neutral-700">
            AI-powered eBook creation with professional formatting and Amazon KDP compliance
          </p>
        </div>

        <Card className="p-xl">
          <form onSubmit={handleSubmit} className="space-y-md">
            <Input
              label="Book Topic or Niche"
              placeholder="e.g., Remote Work Success for Digital Entrepreneurs"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: (e.target as HTMLInputElement).value })}
              error={errors.topic}
              disabled={isGenerating}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-sm">
              <Select
                label="Tone"
                options={toneOptions}
                value={formData.tone}
                onChange={(e) => setFormData({ ...formData, tone: e.target.value as ToneOption })}
                disabled={isGenerating}
              />

              <Select
                label="Target Audience"
                options={audienceOptions}
                value={formData.targetAudience}
                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value as AudienceOption })}
                disabled={isGenerating}
              />

              <Select
                label="Language"
                options={languageOptions}
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value as LanguageOption })}
                disabled={isGenerating}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={isGenerating}
              disabled={isGenerating}
            >
              Generate eBook
            </Button>

            {isGenerating && (
              <div className="pt-md">
                <ProgressBar progress={progress} showPercentage />
              </div>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
};
