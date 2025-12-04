import { useEffect, useState } from 'react';
import { LivingAppsService, extractRecordId } from '@/services/livingAppsService';
import type { StartupVerwaltung, ScoutingAktivitaeten, Loesungen, StartupErfassung } from '@/types/app';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp,
  Building2,
  Target,
  Plus,
  Activity,
  Rocket,
  FileText,
  AlertCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

// Chart Colors
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

// Label Mappings
const STAGE_LABELS: Record<string, string> = {
  idea: 'Ideenphase',
  preseed: 'Pre-Seed',
  seed: 'Seed',
  early: 'Early Stage',
  growth: 'Growth Stage',
  late: 'Late Stage',
  scaleup: 'Scale-up'
};

const PRIORITY_LABELS: Record<string, string> = {
  low: 'Niedrig',
  medium: 'Mittel',
  high: 'Hoch',
  critical: 'Sehr hoch'
};

const INTERACTION_LABELS: Record<string, string> = {
  conference: 'Konferenz/Messe',
  online_research: 'Online-Recherche',
  referral: 'Empfehlung',
  direct_contact: 'Direktkontakt',
  pitch_event: 'Pitch Event',
  demo_day: 'Demo Day',
  phone_call: 'Telefonat',
  video_call: 'Video-Call',
  other: 'Sonstige'
};

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Data States
  const [startups, setStartups] = useState<StartupVerwaltung[]>([]);
  const [activities, setActivities] = useState<ScoutingAktivitaeten[]>([]);
  const [solutions, setSolutions] = useState<Loesungen[]>([]);
  const [submissions, setSubmissions] = useState<StartupErfassung[]>([]);

  // Dialog State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    new_company_name: '',
    new_website: '',
    new_country: '',
    new_city: '',
    new_company_stage: 'seed' as const,
    new_company_description: '',
    new_solution_name: '',
    new_solution_description: '',
    new_value_proposition: '',
    discovery_date: format(new Date(), 'yyyy-MM-dd'),
    discovered_by_firstname: '',
    discovered_by_lastname: ''
  });

  // Load all data
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);

      const [startupsData, activitiesData, solutionsData, submissionsData] = await Promise.all([
        LivingAppsService.getStartupVerwaltung(),
        LivingAppsService.getScoutingAktivitaeten(),
        LivingAppsService.getLoesungen(),
        LivingAppsService.getStartupErfassung()
      ]);

      setStartups(startupsData);
      setActivities(activitiesData);
      setSolutions(solutionsData);
      setSubmissions(submissionsData);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Fehler beim Laden der Daten. Bitte versuchen Sie es erneut.');
    } finally {
      setLoading(false);
    }
  }

  // Handle form submission
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      setSubmitting(true);

      await LivingAppsService.createStartupErfassungEntry(formData);

      // Success - reload data and close dialog
      await loadData();
      setDialogOpen(false);

      // Reset form
      setFormData({
        new_company_name: '',
        new_website: '',
        new_country: '',
        new_city: '',
        new_company_stage: 'seed',
        new_company_description: '',
        new_solution_name: '',
        new_solution_description: '',
        new_value_proposition: '',
        discovery_date: format(new Date(), 'yyyy-MM-dd'),
        discovered_by_firstname: '',
        discovered_by_lastname: ''
      });
    } catch (err) {
      console.error('Error submitting startup:', err);
      alert('Fehler beim Speichern. Bitte versuchen Sie es erneut.');
    } finally {
      setSubmitting(false);
    }
  }

  // Calculate KPIs
  const totalStartups = startups.length;
  const totalActivities = activities.length;
  const totalSolutions = solutions.length;
  const pendingSubmissions = submissions.length;

  // High priority activities
  const highPriorityActivities = activities.filter(a =>
    a.fields.priority_level === 'high' || a.fields.priority_level === 'critical'
  ).length;

  // Stage distribution
  const stageDistribution = Object.entries(
    startups.reduce((acc, s) => {
      const stage = s.fields.company_stage || 'unknown';
      acc[stage] = (acc[stage] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([stage, count]) => ({
    name: STAGE_LABELS[stage] || stage,
    value: count
  }));

  // Interaction type distribution
  const interactionDistribution = Object.entries(
    activities.reduce((acc, a) => {
      const type = a.fields.interaction_type || 'other';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([type, count]) => ({
    name: INTERACTION_LABELS[type] || type,
    value: count
  })).sort((a, b) => b.value - a.value).slice(0, 6);

  // Recent activities (last 5)
  const recentActivities = [...activities]
    .sort((a, b) => {
      const dateA = a.fields.activity_date || a.createdat;
      const dateB = b.fields.activity_date || b.createdat;
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    })
    .slice(0, 5);

  // Top startups by activity count
  const startupActivityCount = activities.reduce((acc, a) => {
    const startupId = extractRecordId(a.fields.startup_scouted);
    if (!startupId) return acc;
    acc[startupId] = (acc[startupId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topStartups = Object.entries(startupActivityCount)
    .map(([id, count]) => {
      const startup = startups.find(s => s.record_id === id);
      return {
        name: startup?.fields.company_name || 'Unbekannt',
        activities: count
      };
    })
    .sort((a, b) => b.activities - a.activities)
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Lade Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600">{error}</p>
          <Button onClick={loadData} className="mt-4">Erneut versuchen</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Startup Scouting Dashboard</h1>
              <p className="text-gray-600 mt-2">Übersicht über alle Scouting-Aktivitäten und Startups</p>
            </div>

            {/* Main Action Button */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Neues Startup erfassen
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Neues Startup erfassen</DialogTitle>
                  <DialogDescription>
                    Erfassen Sie ein neu entdecktes Startup mit allen wichtigen Informationen.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Company Info */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm">Unternehmensinformationen</h3>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="company_name">Firmenname *</Label>
                        <Input
                          id="company_name"
                          value={formData.new_company_name}
                          onChange={(e) => setFormData({...formData, new_company_name: e.target.value})}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="website">Website</Label>
                        <Input
                          id="website"
                          type="url"
                          value={formData.new_website}
                          onChange={(e) => setFormData({...formData, new_website: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="country">Land</Label>
                        <Input
                          id="country"
                          value={formData.new_country}
                          onChange={(e) => setFormData({...formData, new_country: e.target.value})}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="city">Stadt</Label>
                        <Input
                          id="city"
                          value={formData.new_city}
                          onChange={(e) => setFormData({...formData, new_city: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="company_stage">Unternehmensstadium</Label>
                      <Select
                        value={formData.new_company_stage}
                        onValueChange={(value: any) => setFormData({...formData, new_company_stage: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(STAGE_LABELS).map(([key, label]) => (
                            <SelectItem key={key} value={key}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="company_description">Kurzbeschreibung</Label>
                      <Textarea
                        id="company_description"
                        value={formData.new_company_description}
                        onChange={(e) => setFormData({...formData, new_company_description: e.target.value})}
                        rows={3}
                      />
                    </div>
                  </div>

                  {/* Solution Info */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm">Lösungsinformationen</h3>

                    <div className="space-y-2">
                      <Label htmlFor="solution_name">Lösungsname</Label>
                      <Input
                        id="solution_name"
                        value={formData.new_solution_name}
                        onChange={(e) => setFormData({...formData, new_solution_name: e.target.value})}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="solution_description">Lösungsbeschreibung</Label>
                      <Textarea
                        id="solution_description"
                        value={formData.new_solution_description}
                        onChange={(e) => setFormData({...formData, new_solution_description: e.target.value})}
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="value_proposition">Alleinstellungsmerkmal</Label>
                      <Textarea
                        id="value_proposition"
                        value={formData.new_value_proposition}
                        onChange={(e) => setFormData({...formData, new_value_proposition: e.target.value})}
                        rows={2}
                      />
                    </div>
                  </div>

                  {/* Discovery Info */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-sm">Entdeckungsinformationen</h3>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="discovery_date">Entdeckungsdatum</Label>
                        <Input
                          id="discovery_date"
                          type="date"
                          value={formData.discovery_date}
                          onChange={(e) => setFormData({...formData, discovery_date: e.target.value})}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="firstname">Entdecker Vorname</Label>
                        <Input
                          id="firstname"
                          value={formData.discovered_by_firstname}
                          onChange={(e) => setFormData({...formData, discovered_by_firstname: e.target.value})}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastname">Entdecker Nachname</Label>
                        <Input
                          id="lastname"
                          value={formData.discovered_by_lastname}
                          onChange={(e) => setFormData({...formData, discovered_by_lastname: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Abbrechen
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting ? 'Speichert...' : 'Startup erfassen'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Startups</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStartups}</div>
              <p className="text-xs text-muted-foreground">Registrierte Startups</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aktivitäten</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalActivities}</div>
              <p className="text-xs text-muted-foreground">Scouting-Aktivitäten</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Lösungen</CardTitle>
              <Rocket className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalSolutions}</div>
              <p className="text-xs text-muted-foreground">Erfasste Lösungen</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hohe Priorität</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{highPriorityActivities}</div>
              <p className="text-xs text-muted-foreground">Wichtige Follow-ups</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Erfassungen</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{pendingSubmissions}</div>
              <p className="text-xs text-muted-foreground">Neue Erfassungen</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Stage Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Verteilung nach Unternehmensstadium</CardTitle>
            </CardHeader>
            <CardContent>
              {stageDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stageDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {stageDistribution.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-gray-500">
                  Keine Daten verfügbar
                </div>
              )}
            </CardContent>
          </Card>

          {/* Interaction Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Top Interaktionsarten</CardTitle>
            </CardHeader>
            <CardContent>
              {interactionDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={interactionDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#0088FE" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-gray-500">
                  Keine Daten verfügbar
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row - Recent Activities and Top Startups */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activities */}
          <Card>
            <CardHeader>
              <CardTitle>Neueste Aktivitäten</CardTitle>
            </CardHeader>
            <CardContent>
              {recentActivities.length > 0 ? (
                <div className="space-y-4">
                  {recentActivities.map((activity) => {
                    const startupId = extractRecordId(activity.fields.startup_scouted);
                    const startup = startupId ? startups.find(s => s.record_id === startupId) : null;
                    const activityDate = activity.fields.activity_date || activity.createdat;

                    return (
                      <div key={activity.record_id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-sm">
                              {startup?.fields.company_name || 'Unbekanntes Startup'}
                            </p>
                            {activity.fields.priority_level && (
                              <Badge variant={
                                activity.fields.priority_level === 'critical' ? 'destructive' :
                                activity.fields.priority_level === 'high' ? 'default' :
                                'secondary'
                              }>
                                {PRIORITY_LABELS[activity.fields.priority_level]}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-600">
                            {activity.fields.interaction_type ? INTERACTION_LABELS[activity.fields.interaction_type] : 'Interaktion'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {format(new Date(activityDate), 'dd.MM.yyyy', { locale: de })}
                            {activity.fields.scout_firstname && ` • ${activity.fields.scout_firstname} ${activity.fields.scout_lastname || ''}`}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Activity className="h-12 w-12 mx-auto mb-2 opacity-20" />
                  <p>Noch keine Aktivitäten vorhanden</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Startups */}
          <Card>
            <CardHeader>
              <CardTitle>Top Startups nach Aktivitäten</CardTitle>
            </CardHeader>
            <CardContent>
              {topStartups.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topStartups} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} />
                    <Tooltip />
                    <Bar dataKey="activities" fill="#00C49F" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-20" />
                  <p>Noch keine Startup-Daten verfügbar</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
