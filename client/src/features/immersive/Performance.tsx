
import { Star } from 'lucide-react';

const Performance = () => {
    return (
        <div className="space-y-6">
            
            {/* Top Row Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Training Hours Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h3 className="text-slate-900 font-semibold mb-6">Training Hours</h3>
                    <div className="text-center mb-6">
                        <span className="text-4xl font-bold text-slate-900">47.5</span>
                        <p className="text-sm text-slate-500 mt-1">Hours in VR</p>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 mb-2">
                        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                    <p className="text-xs text-slate-400 text-center">75% of recommended training</p>
                </div>

                {/* Scenarios Completed Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h3 className="text-slate-900 font-semibold mb-6">Scenarios Completed</h3>
                    <div className="text-center mb-6">
                        <span className="text-4xl font-bold text-emerald-600">12/15</span>
                        <p className="text-sm text-slate-500 mt-1">Scenarios</p>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 mb-2">
                        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '80%' }}></div>
                    </div>
                    <p className="text-xs text-slate-400 text-center">3 scenarios remaining</p>
                </div>

                {/* Average Performance Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h3 className="text-slate-900 font-semibold mb-6">Average Performance</h3>
                    <div className="text-center mb-4">
                        <span className="text-4xl font-bold text-purple-700">87%</span>
                        <p className="text-sm text-slate-500 mt-1">Overall Score</p>
                    </div>
                    <div className="flex justify-center gap-1 mb-2 text-amber-400">
                        <Star className="w-5 h-5 fill-current" />
                        <Star className="w-5 h-5 fill-current" />
                        <Star className="w-5 h-5 fill-current" />
                        <Star className="w-5 h-5 fill-current" />
                        <Star className="w-5 h-5 stroke-current fill-transparent" />
                    </div>
                    <p className="text-xs text-slate-500 text-center">Excellent performance</p>
                </div>
            </div>

            {/* Bottom Row List */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8">
                <h3 className="text-xl font-bold text-slate-900 mb-6">Performance by Scenario Type</h3>
                
                <div className="space-y-4">
                    {/* Item 1 */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors gap-4">
                        <div className="flex items-center gap-3">
                            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                            <span className="font-semibold text-slate-700">Fire Emergency</span>
                        </div>
                        <div className="flex items-center gap-6 sm:w-1/2 justify-end">
                            <span className="text-sm text-slate-500 w-20 text-right">4 sessions</span>
                            <div className="w-32 bg-slate-100 rounded-full h-2">
                                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '92%' }}></div>
                            </div>
                            <span className="font-bold text-slate-900 w-10 text-right">92%</span>
                        </div>
                    </div>

                    {/* Item 2 */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors gap-4">
                        <div className="flex items-center gap-3">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                            <span className="font-semibold text-slate-700">Man Overboard</span>
                        </div>
                        <div className="flex items-center gap-6 sm:w-1/2 justify-end">
                            <span className="text-sm text-slate-500 w-20 text-right">3 sessions</span>
                            <div className="w-32 bg-slate-100 rounded-full h-2">
                                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '88%' }}></div>
                            </div>
                            <span className="font-bold text-slate-900 w-10 text-right">88%</span>
                        </div>
                    </div>

                    {/* Item 3 */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors gap-4">
                        <div className="flex items-center gap-3">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                            <span className="font-semibold text-slate-700">Collision Avoidance</span>
                        </div>
                        <div className="flex items-center gap-6 sm:w-1/2 justify-end">
                            <span className="text-sm text-slate-500 w-20 text-right">3 sessions</span>
                            <div className="w-32 bg-slate-100 rounded-full h-2">
                                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                            </div>
                            <span className="font-bold text-slate-900 w-10 text-right">85%</span>
                        </div>
                    </div>

                    {/* Item 4 */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors gap-4">
                        <div className="flex items-center gap-3">
                            <span className="w-2.5 h-2.5 rounded-full bg-teal-400"></span>
                            <span className="font-semibold text-slate-700">Engine Emergency</span>
                        </div>
                        <div className="flex items-center gap-6 sm:w-1/2 justify-end">
                            <span className="text-sm text-slate-500 w-20 text-right">2 sessions</span>
                            <div className="w-32 bg-slate-100 rounded-full h-2">
                                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '82%' }}></div>
                            </div>
                            <span className="font-bold text-slate-900 w-10 text-right">82%</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Performance;