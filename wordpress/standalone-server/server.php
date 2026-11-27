<?php
/**
 * Standalone PHP 8 REST API Server for Lead Management System
 * Mimics the WordPress REST API endpoint structure (/wp-json/lead-management/v1/...)
 * Allows testing the backend immediately with: php -S localhost:8000 server.php
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Authorization, X-WP-Nonce, Content-Type, X-Requested-With, Accept, Origin, x-lms-demo-mode');
header('Access-Control-Expose-Headers: X-WP-Total, X-WP-TotalPages');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$db_file = __DIR__ . '/storage/database.json';

function get_db($db_file) {
    if (!file_exists($db_file)) {
        seed_db($db_file);
    }
    $content = file_get_contents($db_file);
    $data = json_decode($content, true);
    return is_array($data) ? $data : seed_db($db_file);
}

function save_db($db_file, $data) {
    file_put_contents($db_file, json_encode($data, JSON_PRETTY_PRINT));
}

function seed_db($db_file) {
    $initial_services = [
        [
            'id' => 1,
            'title' => 'Custom WordPress & React Headless App',
            'description' => 'Decoupled modern web architecture utilizing WordPress REST API as the backend CMS and React with Tailwind CSS on the frontend.',
            'price' => 8500.00,
            'billing_type' => 'fixed',
            'category' => 'Web Development',
            'status' => 'active',
            'delivery_days' => 21,
            'features' => [
                'Headless WordPress API Architecture',
                'Single Page Application (SPA) in React',
                'Tailwind CSS & Mobile Responsive UI',
                'Automated Deployment & CI/CD Pipelines',
                'Advanced Security & Nonce/JWT Protection'
            ],
            'leads_count' => 3,
            'created_at' => date('c', strtotime('-30 days'))
        ],
        [
            'id' => 2,
            'title' => 'Enterprise UI/UX Design System',
            'description' => 'Comprehensive product design sprints including user journey mapping, high-fidelity Figma prototypes, and responsive component libraries.',
            'price' => 5200.00,
            'billing_type' => 'fixed',
            'category' => 'UI/UX Design',
            'status' => 'active',
            'delivery_days' => 14,
            'features' => [
                'User Persona & Journey Research',
                'Design System & Token Library',
                'High-Fidelity Interactive Prototypes',
                'Usability Testing Sessions',
                'Developer Handoff Specifications'
            ],
            'leads_count' => 2,
            'created_at' => date('c', strtotime('-25 days'))
        ],
        [
            'id' => 3,
            'title' => 'E-Commerce Platform Modernization',
            'description' => 'End-to-end WooCommerce / headless store migration, checkout optimization, custom inventory synchronization, and Stripe/PayPal payment gateway integrations.',
            'price' => 12000.00,
            'billing_type' => 'fixed',
            'category' => 'E-Commerce',
            'status' => 'active',
            'delivery_days' => 30,
            'features' => [
                'WooCommerce Headless Storefront',
                'Stripe & Apple Pay Integration',
                'Real-time Inventory Management',
                'Cart Abandonment Automation',
                'High-Traffic Scalability & Redis Caching'
            ],
            'leads_count' => 1,
            'created_at' => date('c', strtotime('-20 days'))
        ],
        [
            'id' => 4,
            'title' => 'SEO & Core Web Vitals Optimization',
            'description' => 'In-depth performance tuning and technical SEO audit aimed at achieving 95+ Google PageSpeed scores, reducing bundle sizes, and dominating organic search rankings.',
            'price' => 3400.00,
            'billing_type' => 'monthly',
            'category' => 'SEO & Marketing',
            'status' => 'active',
            'delivery_days' => 10,
            'features' => [
                'Full Core Web Vitals Audit',
                'Image Optimization & Lazy Loading',
                'Critical CSS & JS Bundle Splitting',
                'Schema.org Rich Snippet Generation',
                'Monthly Keyword Tracking Reports'
            ],
            'leads_count' => 1,
            'created_at' => date('c', strtotime('-18 days'))
        ],
        [
            'id' => 5,
            'title' => 'Cloud Infrastructure & DevOps CI/CD',
            'description' => 'Dockerized container orchestration, automated GitHub Actions testing and deployment workflows, and robust disaster recovery backup solutions.',
            'price' => 6800.00,
            'billing_type' => 'monthly',
            'category' => 'Cloud & DevOps',
            'status' => 'active',
            'delivery_days' => 15,
            'features' => [
                'Docker & Docker Compose Containerization',
                'Automated Multi-Environment CI/CD',
                'AWS / DigitalOcean Cloud Setup',
                'Zero-Downtime Blue/Green Deployments',
                '24/7 Server Health Monitoring'
            ],
            'leads_count' => 1,
            'created_at' => date('c', strtotime('-15 days'))
        ]
    ];

    $initial_leads = [
        [
            'id' => 1,
            'name' => 'Sarah Jenkins',
            'email' => 'sarah.j@acmetech.io',
            'phone' => '+1 (555) 234-5678',
            'company' => 'Acme Technologies Inc.',
            'service_id' => 1,
            'service_name' => 'Custom WordPress & React Headless App',
            'status' => 'converted',
            'estimated_value' => 8500.00,
            'source' => 'Website Form',
            'notes' => [
                ['id' => 'n1', 'date' => '2026-11-10 14:30', 'author' => 'System', 'content' => 'Inbound inquiry submitted via pricing page contact form.'],
                ['id' => 'n2', 'date' => '2026-11-11 10:15', 'author' => 'Alex (Sales)', 'content' => 'Held 30-min discovery call. Budget and timeline are confirmed.'],
                ['id' => 'n3', 'date' => '2026-11-14 16:45', 'author' => 'Sarah (Lead)', 'content' => 'Contract signed! Initial 50% deposit received. Status updated to Converted.']
            ],
            'created_at' => '2026-11-10T14:30:00+00:00',
            'date_formatted' => 'Nov 10, 2026 2:30 PM'
        ],
        [
            'id' => 2,
            'name' => 'Michael Chang',
            'email' => 'mchang@hypergrowth.co',
            'phone' => '+1 (555) 876-5432',
            'company' => 'HyperGrowth Ventures',
            'service_id' => 2,
            'service_name' => 'Enterprise UI/UX Design System',
            'status' => 'qualified',
            'estimated_value' => 5200.00,
            'source' => 'LinkedIn',
            'notes' => [
                ['id' => 'n4', 'date' => '2026-11-18 09:20', 'author' => 'System', 'content' => 'Lead created from LinkedIn outbound outreach.'],
                ['id' => 'n5', 'date' => '2026-11-20 11:00', 'author' => 'Elena (Design Lead)', 'content' => 'Shared portfolio samples and design process overview. Client loved the case studies.']
            ],
            'created_at' => '2026-11-18T09:20:00+00:00',
            'date_formatted' => 'Nov 18, 2026 9:20 AM'
        ],
        [
            'id' => 3,
            'name' => 'Emily Rodriguez',
            'email' => 'emily@boutiqueglam.com',
            'phone' => '+1 (555) 345-6789',
            'company' => 'Boutique Glam Fashion',
            'service_id' => 3,
            'service_name' => 'E-Commerce Platform Modernization',
            'status' => 'in_progress',
            'estimated_value' => 12000.00,
            'source' => 'Referral',
            'notes' => [
                ['id' => 'n6', 'date' => '2026-11-15 13:00', 'author' => 'System', 'content' => 'Referred by Dave Miller.'],
                ['id' => 'n7', 'date' => '2026-11-19 15:30', 'author' => 'Alex (Sales)', 'content' => 'Reviewing their current WooCommerce catalog database. Preparing architectural proposal.']
            ],
            'created_at' => '2026-11-15T13:00:00+00:00',
            'date_formatted' => 'Nov 15, 2026 1:00 PM'
        ],
        [
            'id' => 4,
            'name' => 'David Reynolds',
            'email' => 'david@nexustech.solutions',
            'phone' => '+1 (555) 456-7890',
            'company' => 'Nexus Solutions',
            'service_id' => 5,
            'service_name' => 'Cloud Infrastructure & DevOps CI/CD',
            'status' => 'new',
            'estimated_value' => 6800.00,
            'source' => 'Google Ads',
            'notes' => [
                ['id' => 'n8', 'date' => '2026-11-25 08:45', 'author' => 'System', 'content' => 'Inquiry received for AWS cloud migration and GitHub Actions CI/CD pipeline setup.']
            ],
            'created_at' => '2026-11-25T08:45:00+00:00',
            'date_formatted' => 'Nov 25, 2026 8:45 AM'
        ],
        [
            'id' => 5,
            'name' => 'Olivia Thompson',
            'email' => 'olivia@stridesports.org',
            'phone' => '+1 (555) 567-8901',
            'company' => 'Stride Sports Network',
            'service_id' => 4,
            'service_name' => 'SEO & Core Web Vitals Optimization',
            'status' => 'contacted',
            'estimated_value' => 3400.00,
            'source' => 'Website Form',
            'notes' => [
                ['id' => 'n9', 'date' => '2026-11-22 17:10', 'author' => 'System', 'content' => 'Form submitted requesting speed audit.'],
                ['id' => 'n10', 'date' => '2026-11-23 10:00', 'author' => 'Jordan (Tech)', 'content' => 'Ran preliminary Lighthouse audit (score 42/100). Sent assessment report via email.']
            ],
            'created_at' => '2026-11-22T17:10:00+00:00',
            'date_formatted' => 'Nov 22, 2026 5:10 PM'
        ],
        [
            'id' => 6,
            'name' => 'Marcus Vance',
            'email' => 'marcus@alphaleasing.com',
            'phone' => '+1 (555) 678-9012',
            'company' => 'Alpha Fleet Leasing',
            'service_id' => 1,
            'service_name' => 'Custom WordPress & React Headless App',
            'status' => 'lost',
            'estimated_value' => 8500.00,
            'source' => 'Cold Outreach',
            'notes' => [
                ['id' => 'n11', 'date' => '2026-11-05 11:30', 'author' => 'System', 'content' => 'Outbound cold outreach response.'],
                ['id' => 'n12', 'date' => '2026-11-08 14:00', 'author' => 'Alex (Sales)', 'content' => 'Decided to postpone internal IT initiatives until Q2 2027 due to budget freeze.']
            ],
            'created_at' => '2026-11-05T11:30:00+00:00',
            'date_formatted' => 'Nov 5, 2026 11:30 AM'
        ],
        [
            'id' => 7,
            'name' => 'Sophia Patel',
            'email' => 'spatel@zenithcloud.io',
            'phone' => '+1 (555) 789-0123',
            'company' => 'Zenith Cloud Services',
            'service_id' => 2,
            'service_name' => 'Enterprise UI/UX Design System',
            'status' => 'converted',
            'estimated_value' => 5200.00,
            'source' => 'Referral',
            'notes' => [
                ['id' => 'n13', 'date' => '2026-11-12 16:00', 'author' => 'System', 'content' => 'Inbound referral from existing client.'],
                ['id' => 'n14', 'date' => '2026-11-16 11:30', 'author' => 'Elena (Design Lead)', 'content' => 'Kickoff sprint completed. Sprint 1 deliverables underway.']
            ],
            'created_at' => '2026-11-12T16:00:00+00:00',
            'date_formatted' => 'Nov 12, 2026 4:00 PM'
        ],
        [
            'id' => 8,
            'name' => 'Lucas Bennett',
            'email' => 'lucas@bennettlegal.com',
            'phone' => '+1 (555) 890-1234',
            'company' => 'Bennett Legal Group',
            'service_id' => 1,
            'service_name' => 'Custom WordPress & React Headless App',
            'status' => 'new',
            'estimated_value' => 9500.00,
            'source' => 'Website Form',
            'notes' => [
                ['id' => 'n15', 'date' => '2026-11-26 09:15', 'author' => 'System', 'content' => 'Looking for secure client portal built on WordPress REST backend and React frontend.']
            ],
            'created_at' => '2026-11-26T09:15:00+00:00',
            'date_formatted' => 'Nov 26, 2026 9:15 AM'
        ]
    ];

    $data = [
        'services' => $initial_services,
        'leads'    => $initial_leads,
    ];
    save_db($db_file, $data);
    return $data;
}

// Router
$request_uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];
$db = get_db($db_file);

// Normalize path to strip /wp-json/ or direct /api/
$path = preg_replace('#^/wp-json/#', '/', $request_uri);
$path = preg_replace('#^/api/#', '/', $path);
$path = rtrim($path, '/');

header('Content-Type: application/json; charset=utf-8');

// Root / namespace info endpoint
if ($path === '' || $path === '/' || $path === '/lead-management/v1') {
    echo json_encode([
        'namespace' => 'lead-management/v1',
        'status' => 'active',
        'message' => 'WordPress REST API for Lead Management System is active and running.',
        'routes' => [
            'analytics' => '/wp-json/lead-management/v1/analytics',
            'leads' => '/wp-json/lead-management/v1/leads',
            'services' => '/wp-json/lead-management/v1/services',
            'auth' => '/wp-json/lead-management/v1/auth/login'
        ]
    ], JSON_PRETTY_PRINT);
    exit;
}

// 1. Auth Endpoint
if (($path === '/lead-management/v1/auth/login' || $path === '/auth/login') && $method === 'POST') {
    $raw = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $username = $raw['username'] ?? '';
    $password = $raw['password'] ?? '';

    if (($username === 'admin' && $password === 'admin123') || ($username === 'demo' && $password === 'demo123')) {
        echo json_encode([
            'success' => true,
            'token' => 'demo_token_' . bin2hex(random_bytes(16)),
            'user' => [
                'id' => 1,
                'name' => 'Administrator',
                'email' => 'admin@leadsystem.local',
                'role' => 'admin',
                'capabilities' => ['manage_leads' => true, 'manage_services' => true]
            ]
        ]);
        exit;
    }

    http_response_code(401);
    echo json_encode(['code' => 'invalid_credentials', 'message' => 'Invalid username or password.']);
    exit;
}

// 2. Analytics Endpoint
if (($path === '/lead-management/v1/analytics' || $path === '/analytics') && $method === 'GET') {
    $leads = $db['leads'];
    $total_leads = count($leads);
    $by_status = [
        'new' => 0, 'contacted' => 0, 'in_progress' => 0,
        'qualified' => 0, 'converted' => 0, 'lost' => 0
    ];
    $total_value = 0.0;
    $converted_value = 0.0;
    $services_counter = [];
    $monthly_trend = [];

    foreach ($leads as $l) {
        $st = $l['status'] ?? 'new';
        $by_status[$st] = ($by_status[$st] ?? 0) + 1;
        $val = (float)($l['estimated_value'] ?? 0);
        $total_value += $val;
        if ($st === 'converted') {
            $converted_value += $val;
        }

        $sname = $l['service_name'] ?? 'General';
        $services_counter[$sname] = ($services_counter[$sname] ?? 0) + 1;

        $m = date('M Y', strtotime($l['created_at']));
        if (!isset($monthly_trend[$m])) {
            $monthly_trend[$m] = ['month' => $m, 'leads' => 0, 'converted' => 0];
        }
        $monthly_trend[$m]['leads']++;
        if ($st === 'converted') {
            $monthly_trend[$m]['converted']++;
        }
    }

    $services_breakdown = [];
    foreach ($services_counter as $name => $count) {
        $services_breakdown[] = [
            'name' => $name,
            'count' => $count,
            'pct' => $total_leads > 0 ? round(($count / $total_leads) * 100, 1) : 0
        ];
    }

    $conv_rate = $total_leads > 0 ? round(($by_status['converted'] / $total_leads) * 100, 1) : 0;

    echo json_encode([
        'total_leads' => $total_leads,
        'by_status' => $by_status,
        'conversion_rate' => $conv_rate,
        'total_pipeline_value' => $total_value,
        'converted_value' => $converted_value,
        'services_breakdown' => $services_breakdown,
        'monthly_trend' => array_values($monthly_trend),
        'recent_leads' => array_slice($leads, 0, 5),
    ]);
    exit;
}

// 3. Seed Endpoint
if (($path === '/lead-management/v1/seed' || $path === '/seed') && $method === 'POST') {
    $db = seed_db($db_file);
    echo json_encode(['success' => true, 'message' => 'Database successfully reset and seeded with sample leads and services.']);
    exit;
}

// 4. Leads Collection: GET /leads, POST /leads
if ($path === '/lead-management/v1/leads' || $path === '/leads') {
    if ($method === 'GET') {
        $leads = $db['leads'];

        // Search filter
        if (!empty($_GET['search'])) {
            $s = strtolower(trim($_GET['search']));
            $leads = array_filter($leads, function($item) use ($s) {
                return str_contains(strtolower($item['name'] ?? ''), $s)
                    || str_contains(strtolower($item['email'] ?? ''), $s)
                    || str_contains(strtolower($item['company'] ?? ''), $s)
                    || str_contains(strtolower($item['service_name'] ?? ''), $s);
            });
        }

        // Status filter
        if (!empty($_GET['status']) && $_GET['status'] !== 'all') {
            $st = strtolower(trim($_GET['status']));
            $leads = array_filter($leads, function($item) use ($st) {
                return strtolower($item['status'] ?? '') === $st;
            });
        }

        // Service filter
        if (!empty($_GET['service_id']) && $_GET['service_id'] !== 'all') {
            $sid = (int)$_GET['service_id'];
            $leads = array_filter($leads, function($item) use ($sid) {
                return (int)($item['service_id'] ?? 0) === $sid;
            });
        }

        // Sorting
        $orderby = $_GET['orderby'] ?? 'date';
        $order = strtolower($_GET['order'] ?? 'desc');
        usort($leads, function($a, $b) use ($orderby, $order) {
            $valA = $a[$orderby] ?? ($orderby === 'date' ? $a['created_at'] : $a['name']);
            $valB = $b[$orderby] ?? ($orderby === 'date' ? $b['created_at'] : $b['name']);
            if ($orderby === 'value' || $orderby === 'estimated_value') {
                $cmp = ($a['estimated_value'] ?? 0) <=> ($b['estimated_value'] ?? 0);
            } else {
                $cmp = strcmp((string)$valA, (string)$valB);
            }
            return $order === 'desc' ? -$cmp : $cmp;
        });

        $total = count($leads);
        $page = max(1, (int)($_GET['page'] ?? 1));
        $per_page = max(1, min(100, (int)($_GET['per_page'] ?? 10)));
        $total_pages = (int)ceil($total / $per_page);

        $offset = ($page - 1) * $per_page;
        $paginated = array_slice($leads, $offset, $per_page);

        header('X-WP-Total: ' . $total);
        header('X-WP-TotalPages: ' . $total_pages);
        echo json_encode(array_values($paginated));
        exit;
    }

    if ($method === 'POST') {
        $raw = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        
        // Validation
        if (!empty($raw['website_hp'])) {
            http_response_code(400);
            echo json_encode(['code' => 'spam_detected', 'message' => 'Spam detected.']);
            exit;
        }

        if (empty($raw['name']) || strlen(trim($raw['name'])) < 2) {
            http_response_code(400);
            echo json_encode(['code' => 'invalid_name', 'message' => 'Please provide a valid lead name.']);
            exit;
        }

        if (empty($raw['email']) || !filter_var($raw['email'], FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(['code' => 'invalid_email', 'message' => 'A valid email is required.']);
            exit;
        }

        $sid = (int)($raw['service_id'] ?? 0);
        $sname = 'General Consultation';
        $price = (float)($raw['estimated_value'] ?? 0);

        foreach ($db['services'] as $svc) {
            if ($svc['id'] === $sid) {
                $sname = $svc['title'];
                if ($price <= 0) $price = $svc['price'];
                break;
            }
        }

        $new_id = empty($db['leads']) ? 1 : max(array_column($db['leads'], 'id')) + 1;
        $new_lead = [
            'id' => $new_id,
            'name' => htmlspecialchars(trim($raw['name'])),
            'email' => filter_var(trim($raw['email']), FILTER_SANITIZE_EMAIL),
            'phone' => htmlspecialchars(trim($raw['phone'] ?? '')),
            'company' => htmlspecialchars(trim($raw['company'] ?? '')),
            'service_id' => $sid,
            'service_name' => $sname,
            'status' => in_array($raw['status'] ?? '', ['new', 'contacted', 'in_progress', 'qualified', 'converted', 'lost']) ? $raw['status'] : 'new',
            'estimated_value' => $price,
            'source' => htmlspecialchars(trim($raw['source'] ?? 'Website Form')),
            'notes' => [
                [
                    'id' => uniqid('note_'),
                    'date' => date('Y-m-d H:i'),
                    'author' => 'System',
                    'content' => 'Lead received via ' . ($raw['source'] ?? 'Website Form') . (!empty($raw['message']) ? ': "' . htmlspecialchars(trim($raw['message'])) . '"' : '.')
                ]
            ],
            'created_at' => date('c'),
            'date_formatted' => date('M j, Y g:i A')
        ];

        array_unshift($db['leads'], $new_lead);
        save_db($db_file, $db);

        http_response_code(201);
        echo json_encode($new_lead);
        exit;
    }
}

// 5. Single Lead: GET/PUT/PATCH/DELETE /leads/{id}
if (preg_match('#^/(?:lead-management/v1/)?leads/(\d+)$#', $path, $m)) {
    $lid = (int)$m[1];
    $found_index = -1;
    foreach ($db['leads'] as $idx => $lead) {
        if ($lead['id'] === $lid) {
            $found_index = $idx;
            break;
        }
    }

    if ($found_index === -1) {
        http_response_code(404);
        echo json_encode(['code' => 'not_found', 'message' => 'Lead not found.']);
        exit;
    }

    if ($method === 'GET') {
        echo json_encode($db['leads'][$found_index]);
        exit;
    }

    if ($method === 'PUT' || $method === 'PATCH') {
        $raw = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        $lead = &$db['leads'][$found_index];

        if (isset($raw['name'])) $lead['name'] = htmlspecialchars(trim($raw['name']));
        if (isset($raw['email'])) $lead['email'] = filter_var(trim($raw['email']), FILTER_SANITIZE_EMAIL);
        if (isset($raw['phone'])) $lead['phone'] = htmlspecialchars(trim($raw['phone']));
        if (isset($raw['company'])) $lead['company'] = htmlspecialchars(trim($raw['company']));
        if (isset($raw['estimated_value'])) $lead['estimated_value'] = (float)$raw['estimated_value'];

        if (isset($raw['service_id'])) {
            $lead['service_id'] = (int)$raw['service_id'];
            foreach ($db['services'] as $svc) {
                if ($svc['id'] === $lead['service_id']) {
                    $lead['service_name'] = $svc['title'];
                    break;
                }
            }
        }

        if (isset($raw['status'])) {
            $old_st = $lead['status'];
            $new_st = $raw['status'];
            if ($old_st !== $new_st) {
                $lead['status'] = $new_st;
                $lead['notes'][] = [
                    'id' => uniqid('note_'),
                    'date' => date('Y-m-d H:i'),
                    'author' => 'Admin',
                    'content' => "Status changed from " . strtoupper($old_st) . " to " . strtoupper($new_st)
                ];
            }
        }

        if (!empty($raw['new_note'])) {
            $lead['notes'][] = [
                'id' => uniqid('note_'),
                'date' => date('Y-m-d H:i'),
                'author' => 'Admin',
                'content' => htmlspecialchars(trim($raw['new_note']))
            ];
        }

        save_db($db_file, $db);
        echo json_encode($lead);
        exit;
    }

    if ($method === 'DELETE') {
        array_splice($db['leads'], $found_index, 1);
        save_db($db_file, $db);
        echo json_encode(['success' => true, 'deleted_id' => $lid]);
        exit;
    }
}

// 6. Services Collection: GET /services, POST /services
if ($path === '/lead-management/v1/services' || $path === '/services') {
    if ($method === 'GET') {
        // Recalculate lead counts
        foreach ($db['services'] as &$svc) {
            $svc['leads_count'] = count(array_filter($db['leads'], function($l) use ($svc) {
                return (int)($l['service_id'] ?? 0) === $svc['id'];
            }));
        }
        echo json_encode($db['services']);
        exit;
    }

    if ($method === 'POST') {
        $raw = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        if (empty($raw['title'])) {
            http_response_code(400);
            echo json_encode(['code' => 'missing_title', 'message' => 'Service title is required.']);
            exit;
        }

        $new_id = empty($db['services']) ? 1 : max(array_column($db['services'], 'id')) + 1;
        $new_service = [
            'id' => $new_id,
            'title' => htmlspecialchars(trim($raw['title'])),
            'description' => htmlspecialchars(trim($raw['description'] ?? '')),
            'price' => (float)($raw['price'] ?? 0),
            'billing_type' => $raw['billing_type'] ?? 'one_time',
            'category' => htmlspecialchars(trim($raw['category'] ?? 'Web Development')),
            'status' => in_array($raw['status'] ?? '', ['active', 'inactive']) ? $raw['status'] : 'active',
            'delivery_days' => (int)($raw['delivery_days'] ?? 14),
            'features' => is_array($raw['features'] ?? null) ? $raw['features'] : [],
            'leads_count' => 0,
            'created_at' => date('c')
        ];

        $db['services'][] = $new_service;
        save_db($db_file, $db);

        http_response_code(201);
        echo json_encode($new_service);
        exit;
    }
}

// 7. Single Service: GET/PUT/DELETE /services/{id}
if (preg_match('#^/(?:lead-management/v1/)?services/(\d+)$#', $path, $m)) {
    $sid = (int)$m[1];
    $found_index = -1;
    foreach ($db['services'] as $idx => $svc) {
        if ($svc['id'] === $sid) {
            $found_index = $idx;
            break;
        }
    }

    if ($found_index === -1) {
        http_response_code(404);
        echo json_encode(['code' => 'not_found', 'message' => 'Service not found.']);
        exit;
    }

    if ($method === 'GET') {
        echo json_encode($db['services'][$found_index]);
        exit;
    }

    if ($method === 'PUT') {
        $raw = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        $svc = &$db['services'][$found_index];

        if (isset($raw['title'])) $svc['title'] = htmlspecialchars(trim($raw['title']));
        if (isset($raw['description'])) $svc['description'] = htmlspecialchars(trim($raw['description']));
        if (isset($raw['price'])) $svc['price'] = (float)$raw['price'];
        if (isset($raw['billing_type'])) $svc['billing_type'] = $raw['billing_type'];
        if (isset($raw['category'])) $svc['category'] = htmlspecialchars(trim($raw['category']));
        if (isset($raw['status'])) $svc['status'] = $raw['status'];
        if (isset($raw['delivery_days'])) $svc['delivery_days'] = (int)$raw['delivery_days'];
        if (isset($raw['features']) && is_array($raw['features'])) $svc['features'] = $raw['features'];

        save_db($db_file, $db);
        echo json_encode($svc);
        exit;
    }

    if ($method === 'DELETE') {
        array_splice($db['services'], $found_index, 1);
        save_db($db_file, $db);
        echo json_encode(['success' => true, 'deleted_id' => $sid]);
        exit;
    }
}

// Fallback 404
http_response_code(404);
echo json_encode([
    'code' => 'rest_no_route',
    'message' => 'No route was found matching the URL and request method.',
    'path_received' => $request_uri
]);
