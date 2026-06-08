import React, { useState, useEffect } from 'react';
import { X, Edit2, Save } from 'lucide-react';
import { Individual, FamilyTreeData, Gender } from '../types/gedcom';

interface ProfilePanelProps {
  individual: Individual | null;
  familyData: FamilyTreeData;
  onClose: () => void;
  onUpdate: (data: {
    id: string;
    firstName: string;
    lastName: string;
    maidenName?: string;
    gender: Gender;
    birthDate?: string;
    deathDate?: string;
    story?: string;
    marriageUpdates?: Array<{ familyId: string; marriageDate?: string }>;
  }) => void;
}

export const ProfilePanel: React.FC<ProfilePanelProps> = ({
  individual,
  familyData,
  onClose,
  onUpdate,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    maidenName: '',
    gender: 'U' as Gender,
    birthDate: '',
    deathDate: '',
    story: '',
  });
  const [marriageDates, setMarriageDates] = useState<Record<string, string>>({});

  useEffect(() => {
    if (individual) {
      setFormData({
        firstName: individual.firstName || '',
        lastName: individual.lastName || '',
        maidenName: individual.maidenName || '',
        gender: individual.gender || 'U',
        birthDate: individual.birthDate || '',
        deathDate: individual.deathDate || '',
        story: individual.story || '',
      });
      // Initialize marriage dates
      const dates: Record<string, string> = {};
      individual.spouseOfFamilies.forEach(famId => {
        const family = familyData.families[famId];
        if (family) {
          dates[famId] = family.marriageDate || '';
        }
      });
      setMarriageDates(dates);
      setIsEditing(false);
    }
  }, [individual, familyData]);

  if (!individual) return null;

  const handleSave = () => {
    const marriageUpdates = Object.entries(marriageDates).map(([familyId, marriageDate]) => ({
      familyId,
      marriageDate: marriageDate || undefined,
    }));
    onUpdate({
      id: individual.id,
      ...formData,
      marriageUpdates,
    });
    setIsEditing(false);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const formatDate = (date?: string) => {
    if (!date) return 'Unknown';
    // Check if it's year-only (4 digits)
    if (/^\d{4}$/.test(date)) {
      return date;
    }
    const d = new Date(date);
    if (isNaN(d.getTime())) return date; // Return as-is if invalid
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getAge = () => {
    if (!individual.birthDate) return null;
    // Extract year from date string
    const birthYear = parseInt(individual.birthDate.substring(0, 4));
    if (isNaN(birthYear)) return null;
    const endDate = individual.deathDate || new Date().toISOString();
    const endYear = parseInt(endDate.substring(0, 4));
    if (isNaN(endYear)) return null;
    return endYear - birthYear;
  };

  // Get spouse info for displaying marriage
  const getSpouseInfo = () => {
    return individual.spouseOfFamilies.map(famId => {
      const family = familyData.families[famId];
      if (!family) return null;
      const spouseId = family.husband === individual.id ? family.wife : family.husband;
      const spouse = spouseId ? familyData.individuals[spouseId] : null;
      return { family, spouse, familyId: famId };
    }).filter(Boolean);
  };

  return (
    <div className="fixed right-0 top-12 h-[calc(100vh-3rem)] w-88 bg-white dark:bg-gray-900 shadow-xl z-50 overflow-y-auto border-l border-gray-200 dark:border-gray-800 flex flex-col" style={{ width: '360px' }}>
      {/* Header */}
      <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-5 py-3.5 flex items-center justify-between z-10">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wide">
          {isEditing ? 'Edit Profile' : 'Profile'}
        </h2>
        <div className="flex items-center gap-1">
          {isEditing ? (
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-md transition-colors"
              title="Save changes"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              title="Edit profile"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
            title="Close"
          >
            <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {isEditing ? (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                  First Name
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-shadow"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-shadow"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                Maiden Name
              </label>
              <input
                type="text"
                name="maidenName"
                value={formData.maidenName}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-shadow"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-shadow"
              >
                <option value="U">Unknown</option>
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                  Birth Date
                </label>
                <input
                  type="text"
                  name="birthDate"
                  value={formData.birthDate}
                  onChange={handleChange}
                  placeholder="YYYY or YYYY-MM-DD"
                  className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 transition-shadow"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                  Death Date
                </label>
                <input
                  type="text"
                  name="deathDate"
                  value={formData.deathDate}
                  onChange={handleChange}
                  placeholder="YYYY or YYYY-MM-DD"
                  className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 transition-shadow"
                />
              </div>
            </div>

            {getSpouseInfo().length > 0 && (
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                  Marriage Year(s)
                </label>
                <div className="space-y-2">
                  {getSpouseInfo().map((info: any) => (
                    <div key={info.familyId} className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400 min-w-[90px] truncate">
                        {info.spouse ? `${info.spouse.firstName} ${info.spouse.lastName}` : 'Unknown'}
                      </span>
                      <input
                        type="text"
                        value={marriageDates[info.familyId] || ''}
                        onChange={(e) =>
                          setMarriageDates((prev) => ({ ...prev, [info.familyId]: e.target.value }))
                        }
                        placeholder="YYYY or YYYY-MM-DD"
                        className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 transition-shadow"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                Story / Notes
              </label>
              <textarea
                name="story"
                value={formData.story}
                onChange={handleChange}
                rows={5}
                placeholder="Add personal stories, memories, or historical information…"
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 transition-shadow"
              />
            </div>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            {/* Name hero */}
            <div className="pb-4 border-b border-gray-100 dark:border-gray-800">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">
                {individual.firstName} {individual.lastName}
              </h3>
              {individual.maidenName && (
                <p className="text-sm text-gray-500 dark:text-gray-400 italic mt-0.5">
                  née {individual.maidenName}
                </p>
              )}
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {individual.gender === 'M' ? 'Male' : individual.gender === 'F' ? 'Female' : 'Unknown gender'}
              </p>
            </div>

            {/* Life info */}
            <div className="space-y-3">
              {individual.birthDate && (
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">Born</span>
                  <span className="text-sm text-gray-800 dark:text-gray-200">{formatDate(individual.birthDate)}</span>
                </div>
              )}
              {individual.deathDate && (
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">Died</span>
                  <span className="text-sm text-gray-800 dark:text-gray-200">{formatDate(individual.deathDate)}</span>
                </div>
              )}
              {getAge() !== null && (
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">Age</span>
                  <span className="text-sm text-gray-800 dark:text-gray-200">
                    {getAge()} yrs {individual.deathDate ? '(at death)' : ''}
                  </span>
                </div>
              )}
              {getSpouseInfo().length > 0 && (
                <div>
                  <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">
                    {getSpouseInfo().length === 1 ? 'Married' : 'Marriages'}
                  </span>
                  <div className="mt-1 space-y-0.5">
                    {getSpouseInfo().map((info: any) => (
                      <div key={info.familyId} className="flex justify-between items-baseline">
                        <span className="text-sm text-gray-800 dark:text-gray-200">
                          {info.spouse
                            ? `${info.spouse.firstName} ${info.spouse.lastName}`
                            : 'Unknown spouse'}
                        </span>
                        {info.family.marriageDate && (
                          <span className="text-xs text-gray-400 dark:text-gray-500 ml-2 shrink-0">
                            {formatDate(info.family.marriageDate)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Parents */}
            {individual.childOfFamily && (() => {
              const family = familyData.families[individual.childOfFamily];
              const father = family?.husband ? familyData.individuals[family.husband] : null;
              const mother = family?.wife ? familyData.individuals[family.wife] : null;
              if (!father && !mother) return null;
              return (
                <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                  <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-2">Parents</p>
                  <div className="space-y-1">
                    {father && (
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {father.firstName} {father.lastName}
                        <span className="text-xs text-gray-400 dark:text-gray-500 ml-1">(father)</span>
                      </p>
                    )}
                    {mother && (
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {mother.firstName} {mother.lastName}
                        <span className="text-xs text-gray-400 dark:text-gray-500 ml-1">(mother)</span>
                      </p>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Story */}
            {individual.story && (
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-2">Story</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {individual.story}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Made with Bob