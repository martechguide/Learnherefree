<?php
session_start();
require_once 'config/database.php';
require_once 'includes/auth.php';
require_once 'includes/functions.php';

requireAuth();

$user = getCurrentUser();
$adsterraConfig = getAdsterraConfig($db);

// Sample earnings data (in real implementation, this would come from Adsterra API)
$monthlyStats = [
    'impressions' => 45230,
    'clicks' => 1205,
    'earnings' => 892.45,
    'cpm' => 19.75,
    'ctr' => 2.67
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Monetization Dashboard - Adsterra Integration</title>
    <meta name="description" content="Monitor your Adsterra earnings and ad performance with real-time analytics and comprehensive revenue tracking.">
    
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    
    <style>
        .earnings-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        
        .stat-card {
            transition: transform 0.2s ease;
        }
        
        .stat-card:hover {
            transform: translateY(-2px);
        }
    </style>
</head>
<body class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
                <div class="flex items-center">
                    <a href="index.php" class="text-gray-400 hover:text-gray-600 mr-4">
                        <i class="fas fa-arrow-left"></i>
                    </a>
                    <img src="assets/logo.png" alt="Logo" class="w-8 h-8 mr-3">
                    <div>
                        <h1 class="text-xl font-semibold text-gray-900">Monetization Dashboard</h1>
                        <p class="text-sm text-gray-500">Adsterra Revenue Analytics</p>
                    </div>
                </div>
                
                <div class="flex items-center space-x-4">
                    <a href="admin.php?tab=adsterra" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-cog"></i>
                    </a>
                    <span class="text-sm text-gray-600"><?php echo h($user['first_name']); ?></span>
                    <a href="logout.php" class="text-gray-400 hover:text-gray-500">
                        <i class="fas fa-sign-out-alt"></i>
                    </a>
                </div>
            </div>
        </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Adsterra Overview -->
        <div class="earnings-card rounded-lg p-6 mb-8 text-white">
            <div class="flex items-center justify-between mb-4">
                <div>
                    <h2 class="text-2xl font-bold">Adsterra Network Integration</h2>
                    <p class="opacity-90">High-CPM advertising with premium revenue potential</p>
                </div>
                <div class="text-right">
                    <div class="text-3xl font-bold">$<?php echo number_format($monthlyStats['earnings'], 2); ?></div>
                    <div class="text-sm opacity-75">This Month's Earnings</div>
                </div>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                    <div class="opacity-75">CPM Rate</div>
                    <div class="text-lg font-semibold">$<?php echo $monthlyStats['cpm']; ?></div>
                </div>
                <div>
                    <div class="opacity-75">Impressions</div>
                    <div class="text-lg font-semibold"><?php echo number_format($monthlyStats['impressions']); ?></div>
                </div>
                <div>
                    <div class="opacity-75">Clicks</div>
                    <div class="text-lg font-semibold"><?php echo number_format($monthlyStats['clicks']); ?></div>
                </div>
                <div>
                    <div class="opacity-75">CTR</div>
                    <div class="text-lg font-semibold"><?php echo $monthlyStats['ctr']; ?>%</div>
                </div>
            </div>
        </div>

        <!-- Ad Performance Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <!-- Banner Ads -->
            <div class="stat-card bg-white rounded-lg shadow-sm border p-6">
                <div class="flex items-center mb-4">
                    <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                        <i class="fas fa-rectangle-ad text-blue-600 text-xl"></i>
                    </div>
                    <div>
                        <h3 class="font-semibold text-gray-900">Banner Ads</h3>
                        <p class="text-sm text-gray-500">Header & Content</p>
                    </div>
                </div>
                <div class="space-y-2">
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Status:</span>
                        <span class="text-sm font-medium text-green-600">
                            <i class="fas fa-circle text-xs mr-1"></i>Active
                        </span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">CPM:</span>
                        <span class="text-sm font-medium">$18.50</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Earnings:</span>
                        <span class="text-sm font-medium text-green-600">$245.80</span>
                    </div>
                </div>
            </div>

            <!-- Native Ads -->
            <div class="stat-card bg-white rounded-lg shadow-sm border p-6">
                <div class="flex items-center mb-4">
                    <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                        <i class="fas fa-newspaper text-green-600 text-xl"></i>
                    </div>
                    <div>
                        <h3 class="font-semibold text-gray-900">Native Ads</h3>
                        <p class="text-sm text-gray-500">Content Integration</p>
                    </div>
                </div>
                <div class="space-y-2">
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Status:</span>
                        <span class="text-sm font-medium text-green-600">
                            <i class="fas fa-circle text-xs mr-1"></i>Active
                        </span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">CPM:</span>
                        <span class="text-sm font-medium">$22.30</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Earnings:</span>
                        <span class="text-sm font-medium text-green-600">$389.65</span>
                    </div>
                </div>
            </div>

            <!-- Video Ads -->
            <div class="stat-card bg-white rounded-lg shadow-sm border p-6">
                <div class="flex items-center mb-4">
                    <div class="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mr-4">
                        <i class="fas fa-play text-red-600 text-xl"></i>
                    </div>
                    <div>
                        <h3 class="font-semibold text-gray-900">Video Ads</h3>
                        <p class="text-sm text-gray-500">Pre-roll & Mid-roll</p>
                    </div>
                </div>
                <div class="space-y-2">
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Status:</span>
                        <span class="text-sm font-medium text-yellow-600">
                            <i class="fas fa-circle text-xs mr-1"></i>Pending
                        </span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">CPM:</span>
                        <span class="text-sm font-medium">$35.00</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Potential:</span>
                        <span class="text-sm font-medium text-blue-600">$520.00</span>
                    </div>
                </div>
            </div>

            <!-- Social Bar -->
            <div class="stat-card bg-white rounded-lg shadow-sm border p-6">
                <div class="flex items-center mb-4">
                    <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                        <i class="fas fa-share text-purple-600 text-xl"></i>
                    </div>
                    <div>
                        <h3 class="font-semibold text-gray-900">Social Bar</h3>
                        <p class="text-sm text-gray-500">Bottom Overlay</p>
                    </div>
                </div>
                <div class="space-y-2">
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Status:</span>
                        <span class="text-sm font-medium text-green-600">
                            <i class="fas fa-circle text-xs mr-1"></i>Active
                        </span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">CPM:</span>
                        <span class="text-sm font-medium">$15.75</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Earnings:</span>
                        <span class="text-sm font-medium text-green-600">$157.00</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Revenue Analytics Chart -->
        <div class="bg-white rounded-lg shadow-sm border p-6 mb-8">
            <h3 class="text-lg font-semibold text-gray-900 mb-6">Revenue Trends (Last 7 Days)</h3>
            <div class="h-64">
                <canvas id="revenueChart"></canvas>
            </div>
        </div>

        <!-- Adsterra Setup Guide -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <!-- Setup Instructions -->
            <div class="bg-white rounded-lg shadow-sm border p-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <i class="fas fa-rocket text-blue-600 mr-2"></i>
                    Quick Setup Guide
                </h3>
                <div class="space-y-4">
                    <div class="flex items-start">
                        <div class="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <span class="text-sm font-medium text-blue-600">1</span>
                        </div>
                        <div>
                            <h4 class="font-medium text-gray-900">Create Adsterra Account</h4>
                            <p class="text-sm text-gray-600 mt-1">Sign up at publishers.adsterra.com with your website URL</p>
                            <a href="https://publishers.adsterra.com" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm mt-1 inline-block">
                                <i class="fas fa-external-link-alt mr-1"></i>
                                Sign Up Now
                            </a>
                        </div>
                    </div>
                    
                    <div class="flex items-start">
                        <div class="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <span class="text-sm font-medium text-blue-600">2</span>
                        </div>
                        <div>
                            <h4 class="font-medium text-gray-900">Get Website Approval</h4>
                            <p class="text-sm text-gray-600 mt-1">Submit your website for review (usually approved within 24-48 hours)</p>
                        </div>
                    </div>
                    
                    <div class="flex items-start">
                        <div class="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                            <span class="text-sm font-medium text-blue-600">3</span>
                        </div>
                        <div>
                            <h4 class="font-medium text-gray-900">Create Ad Zones</h4>
                            <p class="text-sm text-gray-600 mt-1">Set up Banner, Native, Video, and Social Bar ad zones</p>
                        </div>
                    </div>
                    
                    <div class="flex items-start">
                        <div class="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                            <span class="text-sm font-medium text-green-600">4</span>
                        </div>
                        <div>
                            <h4 class="font-medium text-gray-900">Add Zone IDs</h4>
                            <p class="text-sm text-gray-600 mt-1">Copy Zone IDs to your admin panel and activate ads</p>
                            <a href="admin.php?tab=adsterra" class="text-green-600 hover:text-green-800 text-sm mt-1 inline-block">
                                <i class="fas fa-cog mr-1"></i>
                                Configure Now
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Revenue Potential -->
            <div class="bg-white rounded-lg shadow-sm border p-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <i class="fas fa-chart-line text-green-600 mr-2"></i>
                    Revenue Potential
                </h3>
                <div class="space-y-4">
                    <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h4 class="font-semibold text-green-900 mb-2">Educational Content Advantage</h4>
                        <ul class="text-sm text-green-800 space-y-1">
                            <li>• Higher CPM rates for educational traffic</li>
                            <li>• Quality audience with longer session times</li>
                            <li>• Premium advertiser demand for learning content</li>
                        </ul>
                    </div>
                    
                    <div class="space-y-3">
                        <div class="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span class="text-sm font-medium">1,000 monthly views</span>
                            <span class="text-green-600 font-semibold">$30 - $60</span>
                        </div>
                        <div class="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span class="text-sm font-medium">10,000 monthly views</span>
                            <span class="text-green-600 font-semibold">$300 - $600</span>
                        </div>
                        <div class="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span class="text-sm font-medium">100,000 monthly views</span>
                            <span class="text-green-600 font-semibold">$3,000 - $6,000</span>
                        </div>
                    </div>
                    
                    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h4 class="font-semibold text-blue-900 mb-2">Payment Information</h4>
                        <ul class="text-sm text-blue-800 space-y-1">
                            <li>• NET-15 payment terms</li>
                            <li>• PayPal, Wire Transfer, Cryptocurrency</li>
                            <li>• $5 minimum payout threshold</li>
                            <li>• Weekly payment options available</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </main>

    <script>
        // Revenue Chart
        const ctx = document.getElementById('revenueChart').getContext('2d');
        const revenueChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan 5', 'Jan 6', 'Jan 7', 'Jan 8', 'Jan 9', 'Jan 10', 'Jan 11'],
                datasets: [{
                    label: 'Daily Earnings ($)',
                    data: [125.50, 142.30, 118.90, 167.20, 189.45, 156.80, 198.75],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value;
                            }
                        }
                    }
                }
            }
        });
    </script>
</body>
</html>