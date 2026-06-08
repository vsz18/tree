import React, { useMemo } from 'react';
import { X, Users, Baby, Heart, Activity, Star } from 'lucide-react';
import { FamilyTreeData } from '../types/gedcom';
import { calculateStatistics } from '../utils/statistics';

interface StatsPanelProps {
    isOpen: boolean;
    onClose: () => void;
    data: FamilyTreeData;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ isOpen, onClose, data }) => {
    const stats = useMemo(() => calculateStatistics(data), [data]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in duration-200">

                {/* Header */}
                <div className="sticky top-0 bg-white dark:bg-gray-800 p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center z-10">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Activity className="w-6 h-6 text-blue-500" />
                            Family Insights
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Interesting facts and figures about your family tree
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 dark:text-gray-400"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content Grid */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">

                    {/* Population Card */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-xl border border-blue-100 dark:border-blue-800/50">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg text-blue-600 dark:text-blue-300">
                                <Users className="w-5 h-5" />
                            </div>
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">Population</h3>
                        </div>
                        <div className="space-y-2">
                            <div className="text-3xl font-bold text-gray-900 dark:text-white">
                                {stats.totalMembers} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">Total Members</span>
                            </div>
                            <div className="flex gap-4 text-sm pt-2">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                                    <span className="text-gray-700 dark:text-gray-300">{stats.genderCount.male} Men</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-3 h-3 rounded-full bg-pink-500"></span>
                                    <span className="text-gray-700 dark:text-gray-300">{stats.genderCount.female} Women</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Families Card */}
                    <div className="bg-green-50 dark:bg-green-900/20 p-5 rounded-xl border border-green-100 dark:border-green-800/50">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-green-100 dark:bg-green-800 rounded-lg text-green-600 dark:text-green-300">
                                <Baby className="w-5 h-5" />
                            </div>
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">Family Size</h3>
                        </div>
                        <div className="space-y-1">
                            <div className="text-3xl font-bold text-gray-900 dark:text-white">
                                {stats.averageChildrenPerFamily}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Average children per family with kids
                            </p>
                        </div>
                    </div>

                    {/* Marriage Card */}
                    <div className="bg-rose-50 dark:bg-rose-900/20 p-5 rounded-xl border border-rose-100 dark:border-rose-800/50">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-rose-100 dark:bg-rose-800 rounded-lg text-rose-600 dark:text-rose-300">
                                <Heart className="w-5 h-5" />
                            </div>
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">Marriage</h3>
                        </div>
                        <div className="space-y-1">
                            <div className="text-3xl font-bold text-gray-900 dark:text-white">
                                {stats.averageMarriageAge ? stats.averageMarriageAge : 'N/A'}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Average age when married
                            </p>
                        </div>
                    </div>

                    {/* Popular Names Card */}
                    <div className="md:col-span-2 bg-amber-50 dark:bg-amber-900/20 p-5 rounded-xl border border-amber-100 dark:border-amber-800/50">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-amber-100 dark:bg-amber-800 rounded-lg text-amber-600 dark:text-amber-300">
                                <Star className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-gray-100">Popular Names</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Most common names in your family</p>
                            </div>
                        </div>
                        <div className="flex gap-8">
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium mb-1">First Name</p>
                                {stats.mostPopularFirstName ? (
                                    <>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.mostPopularFirstName.name}</div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">{stats.mostPopularFirstName.count} {stats.mostPopularFirstName.count === 1 ? 'person' : 'people'}</div>
                                    </>
                                ) : (
                                    <div className="text-lg text-gray-500 dark:text-gray-400">N/A</div>
                                )}
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium mb-1">Last Name</p>
                                {stats.mostPopularLastName ? (
                                    <>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.mostPopularLastName.name}</div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">{stats.mostPopularLastName.count} {stats.mostPopularLastName.count === 1 ? 'person' : 'people'}</div>
                                    </>
                                ) : (
                                    <div className="text-lg text-gray-500 dark:text-gray-400">N/A</div>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};
