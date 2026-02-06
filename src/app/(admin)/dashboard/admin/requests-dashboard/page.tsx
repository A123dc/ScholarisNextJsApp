"use client";

import React, { useState } from "react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Users,
  FileDown,
  Calendar as CalendarIcon,
  Filter,
  Download,
  Star,
  MessageSquare,
  Timer,
  Award,
} from "lucide-react";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "@/components/charts/DynamicChart";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";

// Types
interface AgentPerformance {
  id: string;
  name: string;
  avatar: string;
  department: string;
  requestsHandled: number;
  averageTime: number; // en heures
  rating: number;
  responseRate: number;
  trend: "up" | "down" | "stable";
}

// Mock data
const generateRequestsTrendData = () => {
  const data = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    data.push({
      date: format(date, "dd MMM", { locale: fr }),
      ouvertes: Math.floor(Math.random() * 15) + 5,
      resolues: Math.floor(Math.random() * 20) + 10,
      enCours: Math.floor(Math.random() * 10) + 3,
    });
  }
  return data;
};

const categoryData = [
  { name: "Documents académiques", value: 145, color: "#3b82f6" },
  { name: "Support technique", value: 98, color: "#8b5cf6" },
  { name: "Planification", value: 76, color: "#06b6d4" },
  { name: "Absences", value: 54, color: "#10b981" },
  { name: "Examens", value: 89, color: "#f59e0b" },
  { name: "Stage", value: 43, color: "#ec4899" },
  { name: "Autre", value: 32, color: "#6b7280" },
];

const agentPerformanceData: AgentPerformance[] = [
  {
    id: "1",
    name: "Sophie Martin",
    avatar: "SM",
    department: "Service Scolarité",
    requestsHandled: 156,
    averageTime: 4.2,
    rating: 4.8,
    responseRate: 98,
    trend: "up",
  },
  {
    id: "2",
    name: "Pierre Dubois",
    avatar: "PD",
    department: "Support Technique",
    requestsHandled: 142,
    averageTime: 3.8,
    rating: 4.7,
    responseRate: 96,
    trend: "up",
  },
  {
    id: "3",
    name: "Claire Lefebvre",
    avatar: "CL",
    department: "Coordination Pédagogique",
    requestsHandled: 128,
    averageTime: 5.1,
    rating: 4.6,
    responseRate: 94,
    trend: "stable",
  },
  {
    id: "4",
    name: "Admin RH",
    avatar: "RH",
    department: "Ressources Humaines",
    requestsHandled: 98,
    averageTime: 6.3,
    rating: 4.5,
    responseRate: 91,
    trend: "down",
  },
  {
    id: "5",
    name: "Marc Rousseau",
    avatar: "MR",
    department: "Service Scolarité",
    requestsHandled: 87,
    averageTime: 5.8,
    rating: 4.4,
    responseRate: 89,
    trend: "stable",
  },
];

const categories = [
  "Tous",
  "Documents académiques",
  "Support technique",
  "Planification",
  "Absences",
  "Examens",
  "Stage",
  "Autre",
];

const agents = [
  "Tous",
  "Sophie Martin",
  "Pierre Dubois",
  "Claire Lefebvre",
  "Admin RH",
  "Marc Rousseau",
];

export default function SupervisorDashboard() {
  const [period, setPeriod] = useState("30j");
  const [selectedCategory, setSelectedCategory] = useState("Tous");
  const [selectedAgent, setSelectedAgent] = useState("Tous");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [showFilters, setShowFilters] = useState(false);

  const requestsTrendData = generateRequestsTrendData();

  // Stats principales
  const stats = {
    openRequests: 87,
    openTrend: 12,
    avgResolutionTime: 4.6,
    timeTrend: -8,
    slaBreached: 14,
    slaTrend: -23,
    satisfaction: 4.6,
    satisfactionTrend: 5,
  };

  // Export functions
  const handleExportPDF = () => {
    console.log("Export PDF");
    // Logique d'export PDF
  };

  const handleExportExcel = () => {
    console.log("Export Excel");
    // Logique d'export Excel
  };

  // Colonnes pour la performance des agents
  const performanceColumns: TableColumn<AgentPerformance>[] = [
    {
      key: "name",
      label: "Agent",
      priority: "high",
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm">
            {row.avatar}
          </div>
          <div>
            <div className="font-semibold text-gray-900 dark:text-gray-100">
              {row.name}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {row.department}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "requestsHandled",
      label: "Requêtes traitées",
      priority: "high",
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {value}
          </span>
          {row.trend === "up" && (
            <TrendingUp className="w-4 h-4 text-green-600" />
          )}
          {row.trend === "down" && (
            <TrendingDown className="w-4 h-4 text-red-600" />
          )}
        </div>
      ),
    },
    {
      key: "averageTime",
      label: "Temps moyen",
      priority: "high",
      render: (value) => (
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-blue-500" />
          <span className="font-medium text-gray-900 dark:text-gray-100">
            {value}h
          </span>
        </div>
      ),
    },
    {
      key: "rating",
      label: "Note moyenne",
      priority: "medium",
      render: (value) => (
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {value}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">/5</span>
        </div>
      ),
    },
    {
      key: "responseRate",
      label: "Taux de réponse",
      priority: "medium",
      render: (value) => (
        <Badge
          className={`${
            value >= 95
              ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300"
              : value >= 90
              ? "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300"
              : "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300"
          } border font-semibold`}
        >
          {value}%
        </Badge>
      ),
    },
    {
      key: "performance",
      label: "Performance",
      priority: "high",
      render: (_, row) => {
        const performanceScore =
          (row.requestsHandled / 200) * 40 +
          ((10 - row.averageTime) / 10) * 30 +
          (row.rating / 5) * 30;
        const isExcellent = performanceScore >= 80;
        const isGood = performanceScore >= 60;

        return (
          <Badge
            className={`${
              isExcellent
                ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300"
                : isGood
                ? "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300"
                : "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300"
            } border font-semibold flex items-center gap-1 w-fit`}
          >
            <Award className="w-3.5 h-3.5" />
            {isExcellent ? "Excellent" : isGood ? "Bon" : "Moyen"}
          </Badge>
        );
      },
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 md:p-8">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Header avec filtres */}
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                Tableau de Bord Superviseur
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Vue d'ensemble des performances et statistiques
              </p>
            </div>

            {/* Actions d'export */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={handleExportPDF}
                className="border-red-300 text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                <FileDown className="w-4 h-4 mr-2" />
                PDF
              </Button>
              <Button
                variant="outline"
                onClick={handleExportExcel}
                className="border-green-300 text-green-700 hover:bg-green-50 dark:border-green-700 dark:text-green-400 dark:hover:bg-green-900/20"
              >
                <Download className="w-4 h-4 mr-2" />
                Excel
              </Button>
            </div>
          </div>

          {/* Filtres */}
          <Card className="shadow-md border-gray-200 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    Filtres :
                  </span>
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Période */}
                  <Select value={period} onValueChange={setPeriod}>
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="today">Aujourd'hui</SelectItem>
                      <SelectItem value="7j">7 derniers jours</SelectItem>
                      <SelectItem value="30j">30 derniers jours</SelectItem>
                      <SelectItem value="custom">Personnalisé</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Date picker personnalisé */}
                  {period === "custom" && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="h-10 justify-start text-left font-normal"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {dateRange?.from ? (
                            dateRange.to ? (
                              <>
                                {format(dateRange.from, "dd MMM", {
                                  locale: fr,
                                })}{" "}
                                -{" "}
                                {format(dateRange.to, "dd MMM", { locale: fr })}
                              </>
                            ) : (
                              format(dateRange.from, "dd MMM", { locale: fr })
                            )
                          ) : (
                            <span>Sélectionner une période</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          initialFocus
                          mode="range"
                          defaultMonth={dateRange?.from}
                          selected={dateRange}
                          onSelect={setDateRange}
                          numberOfMonths={2}
                          locale={fr}
                        />
                      </PopoverContent>
                    </Popover>
                  )}

                  {/* Catégorie */}
                  <Select
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Agent */}
                  <Select value={selectedAgent} onValueChange={setSelectedAgent}>
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {agents.map((agent) => (
                        <SelectItem key={agent} value={agent}>
                          {agent}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Requêtes ouvertes */}
          <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <Badge
                  className={`${
                    stats.openTrend > 0
                      ? "bg-orange-100 text-orange-700 border-orange-200"
                      : "bg-green-100 text-green-700 border-green-200"
                  } border flex items-center gap-1`}
                >
                  {stats.openTrend > 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {Math.abs(stats.openTrend)}%
                </Badge>
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Requêtes ouvertes
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {stats.openRequests}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                En attente de traitement
              </p>
            </CardContent>
          </Card>

          {/* Temps moyen de résolution */}
          <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <Timer className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <Badge
                  className={`${
                    stats.timeTrend < 0
                      ? "bg-green-100 text-green-700 border-green-200"
                      : "bg-orange-100 text-orange-700 border-orange-200"
                  } border flex items-center gap-1`}
                >
                  {stats.timeTrend < 0 ? (
                    <TrendingDown className="w-3 h-3" />
                  ) : (
                    <TrendingUp className="w-3 h-3" />
                  )}
                  {Math.abs(stats.timeTrend)}%
                </Badge>
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Temps moyen
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {stats.avgResolutionTime}h
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Temps de résolution moyen
              </p>
            </CardContent>
          </Card>

          {/* SLA dépassé */}
          <Card className="border-l-4 border-l-orange-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <Badge
                  className={`${
                    stats.slaTrend < 0
                      ? "bg-green-100 text-green-700 border-green-200"
                      : "bg-orange-100 text-orange-700 border-orange-200"
                  } border flex items-center gap-1`}
                >
                  {stats.slaTrend < 0 ? (
                    <TrendingDown className="w-3 h-3" />
                  ) : (
                    <TrendingUp className="w-3 h-3" />
                  )}
                  {Math.abs(stats.slaTrend)}%
                </Badge>
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                SLA dépassé
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {stats.slaBreached}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Délai &gt; 48 heures
              </p>
            </CardContent>
          </Card>

          {/* Satisfaction */}
          <Card className="border-l-4 border-l-amber-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <Star className="w-6 h-6 text-amber-600 dark:text-amber-400 fill-amber-600 dark:fill-amber-400" />
                </div>
                <Badge
                  className={`${
                    stats.satisfactionTrend > 0
                      ? "bg-green-100 text-green-700 border-green-200"
                      : "bg-orange-100 text-orange-700 border-orange-200"
                  } border flex items-center gap-1`}
                >
                  {stats.satisfactionTrend > 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {Math.abs(stats.satisfactionTrend)}%
                </Badge>
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Satisfaction
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {stats.satisfaction}/5
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Note moyenne des étudiants
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Graphiques */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Évolution des requêtes (2/3 width) */}
          <Card className="lg:col-span-2 shadow-xl border-gray-200 dark:border-gray-700">
            <CardHeader className="border-b border-gray-200 dark:border-gray-700">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Évolution des requêtes (30 jours)
              </CardTitle>
              <CardDescription>
                Nombre de requêtes ouvertes, en cours et résolues par jour
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={requestsTrendData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    className="text-gray-600 dark:text-gray-400"
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    className="text-gray-600 dark:text-gray-400"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="ouvertes"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    name="Ouvertes"
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="enCours"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    name="En cours"
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="resolues"
                    stroke="#10b981"
                    strokeWidth={2}
                    name="Résolues"
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Répartition par catégorie (1/3 width) */}
          <Card className="shadow-xl border-gray-200 dark:border-gray-700">
            <CardHeader className="border-b border-gray-200 dark:border-gray-700">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Par catégorie
              </CardTitle>
              <CardDescription>
                Répartition des requêtes
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name.split(" ")[0]} ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Performance des agents */}
        <Card className="shadow-xl border-gray-200 dark:border-gray-700">
          <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Users className="w-5 h-5 text-blue-600" />
                  Performance des agents
                </CardTitle>
                <CardDescription>
                  Statistiques détaillées de performance par agent
                </CardDescription>
              </div>
              <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700 text-sm px-3 py-1">
                {agentPerformanceData.length} agents actifs
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ResponsiveTable
              columns={performanceColumns}
              data={agentPerformanceData}
              searchKey={["name", "department"]}
              paginate={10}
              locale="fr"
              keyField="id"
            />
          </CardContent>
        </Card>

        {/* Graphique comparatif agents */}
        <Card className="shadow-xl border-gray-200 dark:border-gray-700">
          <CardHeader className="border-b border-gray-200 dark:border-gray-700">
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-600" />
              Comparaison des performances
            </CardTitle>
            <CardDescription>
              Nombre de requêtes traitées et temps moyen par agent
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={agentPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12 }}
                  className="text-gray-600 dark:text-gray-400"
                  angle={-15}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 12 }}
                  className="text-gray-600 dark:text-gray-400"
                  label={{
                    value: "Requêtes",
                    angle: -90,
                    position: "insideLeft",
                  }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 12 }}
                  className="text-gray-600 dark:text-gray-400"
                  label={{
                    value: "Heures",
                    angle: 90,
                    position: "insideRight",
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="requestsHandled"
                  fill="#3b82f6"
                  name="Requêtes traitées"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  yAxisId="right"
                  dataKey="averageTime"
                  fill="#10b981"
                  name="Temps moyen (h)"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}