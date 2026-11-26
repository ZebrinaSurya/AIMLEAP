<?php
/**
 * Sample Data Generator for Testing and Demonstration.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class LMS_Sample_Data {

    /**
     * Automatically seed if database has no leads.
     */
    public static function seed_if_empty() {
        $count = count( get_posts( array(
            'post_type'      => LMS_CPT::POST_TYPE_LEAD,
            'posts_per_page' => 1,
            'fields'         => 'ids',
        ) ) );

        if ( 0 === $count ) {
            self::seed( false );
        }
    }

    /**
     * Seed realistic sample data.
     */
    public static function seed( $force = false ) {
        // 1. Create Services
        $services_data = array(
            array(
                'title'         => 'Custom WordPress & React Headless App',
                'description'   => 'Decoupled modern web architecture utilizing WordPress REST API or WPGraphQL as the backend CMS and React with Tailwind CSS on the frontend for lightning-fast digital experiences.',
                'price'         => 8500.00,
                'billing_type'  => 'fixed',
                'category'      => 'Web Development',
                'status'        => 'active',
                'delivery_days' => 21,
                'features'      => array(
                    'Headless WordPress API Architecture',
                    'Single Page Application (SPA) in React',
                    'Tailwind CSS & Mobile Responsive UI',
                    'Automated Deployment & CI/CD Pipelines',
                    'Advanced Security & Nonce/JWT Protection'
                ),
            ),
            array(
                'title'         => 'Enterprise UI/UX Design System',
                'description'   => 'Comprehensive product design sprints including user journey mapping, high-fidelity Figma prototypes, and responsive component libraries.',
                'price'         => 5200.00,
                'billing_type'  => 'fixed',
                'category'      => 'UI/UX Design',
                'status'        => 'active',
                'delivery_days' => 14,
                'features'      => array(
                    'User Persona & Journey Research',
                    'Design System & Token Library',
                    'High-Fidelity Interactive Prototypes',
                    'Usability Testing Sessions',
                    'Developer Handoff Specifications'
                ),
            ),
            array(
                'title'         => 'E-Commerce Platform Modernization',
                'description'   => 'End-to-end WooCommerce / headless store migration, checkout optimization, custom inventory synchronization, and Stripe/PayPal payment gateway integrations.',
                'price'         => 12000.00,
                'billing_type'  => 'fixed',
                'category'      => 'E-Commerce',
                'status'        => 'active',
                'delivery_days' => 30,
                'features'      => array(
                    'WooCommerce Headless Storefront',
                    'Stripe & Apple Pay Integration',
                    'Real-time Inventory Management',
                    'Cart Abandonment Automation',
                    'High-Traffic Scalability & Redis Caching'
                ),
            ),
            array(
                'title'         => 'SEO & Core Web Vitals Optimization',
                'description'   => 'In-depth performance tuning and technical SEO audit aimed at achieving 95+ Google PageSpeed scores, reducing bundle sizes, and dominating organic search rankings.',
                'price'         => 3400.00,
                'billing_type'  => 'monthly',
                'category'      => 'SEO & Marketing',
                'status'        => 'active',
                'delivery_days' => 10,
                'features'      => array(
                    'Full Core Web Vitals Audit',
                    'Image Optimization & Lazy Loading',
                    'Critical CSS & JS Bundle Splitting',
                    'Schema.org Rich Snippet Generation',
                    'Monthly Keyword Tracking Reports'
                ),
            ),
            array(
                'title'         => 'Cloud Infrastructure & DevOps CI/CD',
                'description'   => 'Dockerized container orchestration, automated GitHub Actions testing and deployment workflows, and robust disaster recovery backup solutions.',
                'price'         => 6800.00,
                'billing_type'  => 'monthly',
                'category'      => 'Cloud & DevOps',
                'status'        => 'active',
                'delivery_days' => 15,
                'features'      => array(
                    'Docker & Docker Compose Containerization',
                    'Automated Multi-Environment CI/CD',
                    'AWS / DigitalOcean Cloud Setup',
                    'Zero-Downtime Blue/Green Deployments',
                    '24/7 Server Health Monitoring'
                ),
            ),
        );

        $service_ids = array();
        foreach ( $services_data as $s ) {
            $existing = get_page_by_title( $s['title'], OBJECT, LMS_CPT::POST_TYPE_SERVICE );
            if ( $existing && ! $force ) {
                $service_ids[$s['title']] = $existing->ID;
                continue;
            }

            $id = wp_insert_post( array(
                'post_title'   => $s['title'],
                'post_content' => $s['description'],
                'post_type'    => LMS_CPT::POST_TYPE_SERVICE,
                'post_status'  => 'publish',
            ) );

            if ( ! is_wp_error( $id ) ) {
                update_post_meta( $id, '_service_price', $s['price'] );
                update_post_meta( $id, '_service_billing_type', $s['billing_type'] );
                update_post_meta( $id, '_service_category', $s['category'] );
                update_post_meta( $id, '_service_status', $s['status'] );
                update_post_meta( $id, '_service_delivery_days', $s['delivery_days'] );
                update_post_meta( $id, '_service_features', $s['features'] );
                $service_ids[$s['title']] = $id;
            }
        }

        // 2. Create Realistic Leads
        $leads_data = array(
            array(
                'name'            => 'Sarah Jenkins',
                'email'           => 'sarah.j@acmetech.io',
                'phone'           => '+1 (555) 234-5678',
                'company'         => 'Acme Technologies Inc.',
                'service'         => 'Custom WordPress & React Headless App',
                'status'          => 'converted',
                'estimated_value' => 8500.00,
                'source'          => 'Website Form',
                'notes'           => array(
                    array( 'id' => 'n1', 'date' => '2026-11-10 14:30', 'author' => 'System', 'content' => 'Inbound inquiry submitted via pricing page contact form.' ),
                    array( 'id' => 'n2', 'date' => '2026-11-11 10:15', 'author' => 'Alex (Sales)', 'content' => 'Held 30-min discovery call. Budget and timeline are confirmed.' ),
                    array( 'id' => 'n3', 'date' => '2026-11-14 16:45', 'author' => 'Sarah (Lead)', 'content' => 'Contract signed! Initial 50% deposit received. Status updated to Converted.' ),
                ),
            ),
            array(
                'name'            => 'Michael Chang',
                'email'           => 'mchang@hypergrowth.co',
                'phone'           => '+1 (555) 876-5432',
                'company'         => 'HyperGrowth Ventures',
                'service'         => 'Enterprise UI/UX Design System',
                'status'          => 'qualified',
                'estimated_value' => 5200.00,
                'source'          => 'LinkedIn',
                'notes'           => array(
                    array( 'id' => 'n4', 'date' => '2026-11-18 09:20', 'author' => 'System', 'content' => 'Lead created from LinkedIn outbound outreach.' ),
                    array( 'id' => 'n5', 'date' => '2026-11-20 11:00', 'author' => 'Elena (Design Lead)', 'content' => 'Shared portfolio samples and design process overview. Client loved the case studies.' ),
                ),
            ),
            array(
                'name'            => 'Emily Rodriguez',
                'email'           => 'emily@boutiqueglam.com',
                'phone'           => '+1 (555) 345-6789',
                'company'         => 'Boutique Glam Fashion',
                'service'         => 'E-Commerce Platform Modernization',
                'status'          => 'in_progress',
                'estimated_value' => 12000.00,
                'source'          => 'Referral',
                'notes'           => array(
                    array( 'id' => 'n6', 'date' => '2026-11-15 13:00', 'author' => 'System', 'content' => 'Referred by Dave Miller.' ),
                    array( 'id' => 'n7', 'date' => '2026-11-19 15:30', 'author' => 'Alex (Sales)', 'content' => 'Reviewing their current WooCommerce catalog database. Preparing architectural proposal.' ),
                ),
            ),
            array(
                'name'            => 'David Reynolds',
                'email'           => 'david@nexustech.solutions',
                'phone'           => '+1 (555) 456-7890',
                'company'         => 'Nexus Solutions',
                'service'         => 'Cloud Infrastructure & DevOps CI/CD',
                'status'          => 'new',
                'estimated_value' => 6800.00,
                'source'          => 'Google Ads',
                'notes'           => array(
                    array( 'id' => 'n8', 'date' => '2026-11-25 08:45', 'author' => 'System', 'content' => 'Inquiry received for AWS cloud migration and GitHub Actions CI/CD pipeline setup.' ),
                ),
            ),
            array(
                'name'            => 'Olivia Thompson',
                'email'           => 'olivia@stridesports.org',
                'phone'           => '+1 (555) 567-8901',
                'company'         => 'Stride Sports Network',
                'service'         => 'SEO & Core Web Vitals Optimization',
                'status'          => 'contacted',
                'estimated_value' => 3400.00,
                'source'          => 'Website Form',
                'notes'           => array(
                    array( 'id' => 'n9', 'date' => '2026-11-22 17:10', 'author' => 'System', 'content' => 'Form submitted requesting speed audit.' ),
                    array( 'id' => 'n10', 'date' => '2026-11-23 10:00', 'author' => 'Jordan (Tech)', 'content' => 'Ran preliminary Lighthouse audit (score 42/100). Sent assessment report via email.' ),
                ),
            ),
            array(
                'name'            => 'Marcus Vance',
                'email'           => 'marcus@alphaleasing.com',
                'phone'           => '+1 (555) 678-9012',
                'company'         => 'Alpha Fleet Leasing',
                'service'         => 'Custom WordPress & React Headless App',
                'status'          => 'lost',
                'estimated_value' => 8500.00,
                'source'          => 'Cold Outreach',
                'notes'           => array(
                    array( 'id' => 'n11', 'date' => '2026-11-05 11:30', 'author' => 'System', 'content' => 'Outbound cold outreach response.' ),
                    array( 'id' => 'n12', 'date' => '2026-11-08 14:00', 'author' => 'Alex (Sales)', 'content' => 'Decided to postpone internal IT initiatives until Q2 2027 due to budget freeze.' ),
                ),
            ),
            array(
                'name'            => 'Sophia Patel',
                'email'           => 'spatel@zenithcloud.io',
                'phone'           => '+1 (555) 789-0123',
                'company'         => 'Zenith Cloud Services',
                'service'         => 'Enterprise UI/UX Design System',
                'status'          => 'converted',
                'estimated_value' => 5200.00,
                'source'          => 'Referral',
                'notes'           => array(
                    array( 'id' => 'n13', 'date' => '2026-11-12 16:00', 'author' => 'System', 'content' => 'Inbound referral from existing client.' ),
                    array( 'id' => 'n14', 'date' => '2026-11-16 11:30', 'author' => 'Elena (Design Lead)', 'content' => 'Kickoff sprint completed. Sprint 1 deliverables underway.' ),
                ),
            ),
            array(
                'name'            => 'Lucas Bennett',
                'email'           => 'lucas@bennettlegal.com',
                'phone'           => '+1 (555) 890-1234',
                'company'         => 'Bennett Legal Group',
                'service'         => 'Custom WordPress & React Headless App',
                'status'          => 'new',
                'estimated_value' => 9500.00,
                'source'          => 'Website Form',
                'notes'           => array(
                    array( 'id' => 'n15', 'date' => '2026-11-26 09:15', 'author' => 'System', 'content' => 'Looking for secure client portal built on WordPress REST backend and React frontend.' ),
                ),
            ),
        );

        foreach ( $leads_data as $ld ) {
            $existing_lead = get_page_by_title( $ld['name'], OBJECT, LMS_CPT::POST_TYPE_LEAD );
            if ( $existing_lead && ! $force ) {
                continue;
            }

            $lid = wp_insert_post( array(
                'post_title'   => $ld['name'],
                'post_type'    => LMS_CPT::POST_TYPE_LEAD,
                'post_status'  => 'publish',
            ) );

            if ( ! is_wp_error( $lid ) ) {
                update_post_meta( $lid, '_lead_email', $ld['email'] );
                update_post_meta( $lid, '_lead_phone', $ld['phone'] );
                update_post_meta( $lid, '_lead_company', $ld['company'] );
                update_post_meta( $lid, '_lead_status', $ld['status'] );
                update_post_meta( $lid, '_lead_estimated_value', $ld['estimated_value'] );
                update_post_meta( $lid, '_lead_source', $ld['source'] );
                update_post_meta( $lid, '_lead_notes', $ld['notes'] );

                if ( isset( $service_ids[$ld['service']] ) ) {
                    update_post_meta( $lid, '_lead_service_id', $service_ids[$ld['service']] );
                    update_post_meta( $lid, '_lead_service_name', $ld['service'] );
                }
            }
        }
    }
}
