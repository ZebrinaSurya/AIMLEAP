<?php
/**
 * WP-Admin enhancements, menus, list table columns, and filters.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class LMS_Admin {

    /**
     * Initialize admin hooks.
     */
    public static function init() {
        if ( ! is_admin() ) {
            return;
        }

        add_action( 'admin_menu', array( __CLASS__, 'register_admin_menus' ) );
        add_action( 'admin_head', array( __CLASS__, 'admin_custom_styles' ) );

        // Leads table customizations
        add_filter( 'manage_' . LMS_CPT::POST_TYPE_LEAD . '_posts_columns', array( __CLASS__, 'lead_columns' ) );
        add_action( 'manage_' . LMS_CPT::POST_TYPE_LEAD . '_posts_custom_column', array( __CLASS__, 'lead_custom_column_content' ), 10, 2 );
        add_filter( 'manage_edit-' . LMS_CPT::POST_TYPE_LEAD . '_sortable_columns', array( __CLASS__, 'lead_sortable_columns' ) );
        add_action( 'restrict_manage_posts', array( __CLASS__, 'add_leads_table_filters' ) );
        add_action( 'pre_get_posts', array( __CLASS__, 'filter_leads_query' ) );

        // Services table customizations
        add_filter( 'manage_' . LMS_CPT::POST_TYPE_SERVICE . '_posts_columns', array( __CLASS__, 'service_columns' ) );
        add_action( 'manage_' . LMS_CPT::POST_TYPE_SERVICE . '_posts_custom_column', array( __CLASS__, 'service_custom_column_content' ), 10, 2 );

        // Dashboard widget
        add_action( 'wp_dashboard_setup', array( __CLASS__, 'add_dashboard_widget' ) );
    }

    /**
     * Register Admin Menus.
     */
    public static function register_admin_menus() {
        add_menu_page(
            __( 'Lead Management', 'lead-management-system' ),
            __( 'Lead Management', 'lead-management-system' ),
            'edit_posts',
            'lms-dashboard',
            array( __CLASS__, 'render_admin_dashboard' ),
            'dashicons-chart-pie',
            25
        );

        add_submenu_page(
            'lms-dashboard',
            __( 'LMS Overview', 'lead-management-system' ),
            __( 'Overview', 'lead-management-system' ),
            'edit_posts',
            'lms-dashboard',
            array( __CLASS__, 'render_admin_dashboard' )
        );

        add_submenu_page(
            'lms-dashboard',
            __( 'All Leads', 'lead-management-system' ),
            __( 'Leads', 'lead-management-system' ),
            'edit_posts',
            'edit.php?post_type=' . LMS_CPT::POST_TYPE_LEAD
        );

        add_submenu_page(
            'lms-dashboard',
            __( 'All Services', 'lead-management-system' ),
            __( 'Services', 'lead-management-system' ),
            'manage_options',
            'edit.php?post_type=' . LMS_CPT::POST_TYPE_SERVICE
        );

        add_submenu_page(
            'lms-dashboard',
            __( 'API & Settings', 'lead-management-system' ),
            __( 'API & Settings', 'lead-management-system' ),
            'manage_options',
            'lms-settings',
            array( __CLASS__, 'render_settings_page' )
        );
    }

    /**
     * Inject custom badge CSS in WP Admin.
     */
    public static function admin_custom_styles() {
        ?>
        <style>
            .lms-badge {
                display: inline-block;
                padding: 4px 10px;
                border-radius: 9999px;
                font-size: 11px;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.05em;
            }
            .lms-status-new { background-color: #dbeafe; color: #1e40af; }
            .lms-status-contacted { background-color: #f3e8ff; color: #6b21a8; }
            .lms-status-in_progress { background-color: #fef3c7; color: #92400e; }
            .lms-status-qualified { background-color: #cffafe; color: #155e75; }
            .lms-status-converted { background-color: #dcfce7; color: #166534; }
            .lms-status-lost { background-color: #fee2e2; color: #991b1b; }
            .lms-card {
                background: #fff;
                border: 1px solid #c3c4c7;
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 20px;
                box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            }
            .lms-stat-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 16px;
                margin-top: 15px;
            }
            .lms-stat-card {
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 6px;
                padding: 16px;
            }
            .lms-stat-card h4 { margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase; }
            .lms-stat-card .val { font-size: 24px; font-weight: bold; color: #0f172a; }
        </style>
        <?php
    }

    /**
     * Columns for Leads table.
     */
    public static function lead_columns( $columns ) {
        $new_columns = array();
        $new_columns['cb']               = $columns['cb'];
        $new_columns['title']            = __( 'Lead Name', 'lead-management-system' );
        $new_columns['lead_contact']     = __( 'Contact Info', 'lead-management-system' );
        $new_columns['lead_company']     = __( 'Company', 'lead-management-system' );
        $new_columns['lead_service']     = __( 'Service Requested', 'lead-management-system' );
        $new_columns['lead_status']      = __( 'Status', 'lead-management-system' );
        $new_columns['lead_value']       = __( 'Pipeline Value', 'lead-management-system' );
        $new_columns['date']             = $columns['date'];
        return $new_columns;
    }

    /**
     * Render Leads table column content.
     */
    public static function lead_custom_column_content( $column, $post_id ) {
        switch ( $column ) {
            case 'lead_contact':
                $email = get_post_meta( $post_id, '_lead_email', true );
                $phone = get_post_meta( $post_id, '_lead_phone', true );
                if ( $email ) {
                    echo '<a href="mailto:' . esc_attr( $email ) . '">' . esc_html( $email ) . '</a><br />';
                }
                if ( $phone ) {
                    echo '<small style="color:#64748b;">' . esc_html( $phone ) . '</small>';
                }
                break;

            case 'lead_company':
                $company = get_post_meta( $post_id, '_lead_company', true );
                echo esc_html( $company ?: '—' );
                break;

            case 'lead_service':
                $service_id   = get_post_meta( $post_id, '_lead_service_id', true );
                $service_name = get_post_meta( $post_id, '_lead_service_name', true );
                if ( $service_id && $service = get_post( $service_id ) ) {
                    echo '<strong>' . esc_html( $service->post_title ) . '</strong>';
                } elseif ( $service_name ) {
                    echo esc_html( $service_name );
                } else {
                    echo '<span style="color:#94a3b8;">Unassigned</span>';
                }
                break;

            case 'lead_status':
                $status = get_post_meta( $post_id, '_lead_status', true ) ?: 'new';
                $labels = array(
                    'new'         => 'New Lead',
                    'contacted'   => 'Contacted',
                    'in_progress' => 'In Progress',
                    'qualified'   => 'Qualified',
                    'converted'   => 'Converted',
                    'lost'        => 'Lost'
                );
                $label = $labels[$status] ?? ucfirst( $status );
                echo '<span class="lms-badge lms-status-' . esc_attr( $status ) . '">' . esc_html( $label ) . '</span>';
                break;

            case 'lead_value':
                $value = get_post_meta( $post_id, '_lead_estimated_value', true );
                if ( is_numeric( $value ) && $value > 0 ) {
                    echo '<strong>$' . number_format( (float)$value, 2 ) . '</strong>';
                } else {
                    echo '<span style="color:#94a3b8;">—</span>';
                }
                break;
        }
    }

    /**
     * Sortable columns.
     */
    public static function lead_sortable_columns( $columns ) {
        $columns['lead_value'] = 'lead_value';
        return $columns;
    }

    /**
     * Filter Leads table in WP-Admin by Status and Service.
     */
    public static function add_leads_table_filters() {
        global $typenow;
        if ( LMS_CPT::POST_TYPE_LEAD === $typenow ) {
            // Status filter
            $selected_status = isset( $_GET['lead_status_filter'] ) ? sanitize_key( $_GET['lead_status_filter'] ) : '';
            $statuses = array(
                'new'         => 'New',
                'contacted'   => 'Contacted',
                'in_progress' => 'In Progress',
                'qualified'   => 'Qualified',
                'converted'   => 'Converted',
                'lost'        => 'Lost'
            );
            ?>
            <select name="lead_status_filter">
                <option value=""><?php _e( 'All Statuses', 'lead-management-system' ); ?></option>
                <?php foreach ( $statuses as $k => $label ) : ?>
                    <option value="<?php echo esc_attr( $k ); ?>" <?php selected( $selected_status, $k ); ?>>
                        <?php echo esc_html( $label ); ?>
                    </option>
                <?php endforeach; ?>
            </select>
            <?php
        }
    }

    /**
     * Apply admin filter query.
     */
    public static function filter_leads_query( $query ) {
        global $pagenow, $typenow;
        if ( is_admin() && 'edit.php' === $pagenow && LMS_CPT::POST_TYPE_LEAD === $typenow && $query->is_main_query() ) {
            if ( ! empty( $_GET['lead_status_filter'] ) ) {
                $status = sanitize_key( $_GET['lead_status_filter'] );
                $meta_query = $query->get( 'meta_query' ) ?: array();
                $meta_query[] = array(
                    'key'     => '_lead_status',
                    'value'   => $status,
                    'compare' => '='
                );
                $query->set( 'meta_query', $meta_query );
            }
        }
    }

    /**
     * Columns for Services table.
     */
    public static function service_columns( $columns ) {
        $new_columns = array();
        $new_columns['cb']             = $columns['cb'];
        $new_columns['title']          = __( 'Service Name', 'lead-management-system' );
        $new_columns['service_price']  = __( 'Base Price', 'lead-management-system' );
        $new_columns['service_type']   = __( 'Billing Model', 'lead-management-system' );
        $new_columns['service_status'] = __( 'Status', 'lead-management-system' );
        $new_columns['service_leads']  = __( 'Total Leads', 'lead-management-system' );
        $new_columns['date']           = $columns['date'];
        return $new_columns;
    }

    /**
     * Render Services table column content.
     */
    public static function service_custom_column_content( $column, $post_id ) {
        switch ( $column ) {
            case 'service_price':
                $price = get_post_meta( $post_id, '_service_price', true );
                echo $price ? '<strong>$' . number_format( (float)$price, 2 ) . '</strong>' : '—';
                break;

            case 'service_type':
                $type = get_post_meta( $post_id, '_service_billing_type', true ) ?: 'one_time';
                echo esc_html( ucwords( str_replace( '_', ' ', $type ) ) );
                break;

            case 'service_status':
                $status = get_post_meta( $post_id, '_service_status', true ) ?: 'active';
                if ( 'active' === $status ) {
                    echo '<span style="color:#16a34a; font-weight:600;">● Active</span>';
                } else {
                    echo '<span style="color:#94a3b8; font-weight:600;">○ Inactive</span>';
                }
                break;

            case 'service_leads':
                $lead_count = count( get_posts( array(
                    'post_type'      => LMS_CPT::POST_TYPE_LEAD,
                    'posts_per_page' => -1,
                    'post_status'    => 'publish',
                    'meta_key'       => '_lead_service_id',
                    'meta_value'     => $post_id,
                    'fields'         => 'ids',
                ) ) );
                echo '<strong>' . intval( $lead_count ) . '</strong>';
                break;
        }
    }

    /**
     * WP-Admin Overview Dashboard Page.
     */
    public static function render_admin_dashboard() {
        // Handle manual seed button
        if ( isset( $_POST['lms_seed_data'] ) && check_admin_referer( 'lms_seed_nonce' ) ) {
            LMS_Sample_Data::seed( true );
            echo '<div class="notice notice-success is-dismissible"><p><strong>Success!</strong> Sample services and leads have been generated.</p></div>';
        }

        $analytics = LMS_REST_API::calculate_analytics();
        ?>
        <div class="wrap">
            <h1 style="display:flex; align-items:center; gap:10px;">
                <span class="dashicons dashicons-chart-pie" style="font-size:32px; width:32px; height:32px;"></span>
                Lead Management System &amp; Headless API
            </h1>
            <p>Welcome to the central command center for Leads and Services. This WordPress installation powers the headless React dashboard.</p>

            <div class="lms-card">
                <h2>Real-Time Pipeline Analytics</h2>
                <div class="lms-stat-grid">
                    <div class="lms-stat-card">
                        <h4>Total Leads</h4>
                        <div class="val"><?php echo intval( $analytics['total_leads'] ); ?></div>
                    </div>
                    <div class="lms-stat-card">
                        <h4>New / Uncontacted</h4>
                        <div class="val" style="color:#2563eb;"><?php echo intval( $analytics['by_status']['new'] ?? 0 ); ?></div>
                    </div>
                    <div class="lms-stat-card">
                        <h4>In Progress / Qualified</h4>
                        <div class="val" style="color:#d97706;"><?php echo intval( ( $analytics['by_status']['in_progress'] ?? 0 ) + ( $analytics['by_status']['qualified'] ?? 0 ) ); ?></div>
                    </div>
                    <div class="lms-stat-card">
                        <h4>Converted Deals</h4>
                        <div class="val" style="color:#16a34a;"><?php echo intval( $analytics['by_status']['converted'] ?? 0 ); ?></div>
                    </div>
                    <div class="lms-stat-card">
                        <h4>Conversion Rate</h4>
                        <div class="val"><?php echo esc_html( $analytics['conversion_rate'] ); ?>%</div>
                    </div>
                    <div class="lms-stat-card">
                        <h4>Total Pipeline Value</h4>
                        <div class="val" style="color:#059669;">$<?php echo number_format( (float)$analytics['total_pipeline_value'], 2 ); ?></div>
                    </div>
                </div>
            </div>

            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px;">
                <div class="lms-card">
                    <h3>Frontend Integration</h3>
                    <p>The companion React application interacts with this WordPress backend via the custom REST API endpoints at <code>/wp-json/lead-management/v1/</code>.</p>
                    <p>
                        <a href="<?php echo esc_url( home_url( '/wp-json/lead-management/v1/leads' ) ); ?>" target="_blank" class="button button-secondary">
                            View Leads REST Endpoint &rarr;
                        </a>
                        &nbsp;
                        <a href="<?php echo esc_url( home_url( '/wp-json/lead-management/v1/analytics' ) ); ?>" target="_blank" class="button button-secondary">
                            View Analytics REST Endpoint &rarr;
                        </a>
                    </p>
                </div>

                <div class="lms-card">
                    <h3>Sample Data Seeder</h3>
                    <p>Quickly populate test leads and service offerings to test the React dashboard, filtering, search, and charts.</p>
                    <form method="post">
                        <?php wp_nonce_field( 'lms_seed_nonce' ); ?>
                        <input type="submit" name="lms_seed_data" class="button button-primary" value="Seed Realistic Demo Leads &amp; Services" />
                    </form>
                </div>
            </div>
        </div>
        <?php
    }

    /**
     * WP-Admin Settings Page.
     */
    public static function render_settings_page() {
        ?>
        <div class="wrap">
            <h1>Lead Management Settings &amp; REST API Guide</h1>
            <div class="lms-card">
                <h2>API Endpoints Reference</h2>
                <table class="widefat striped">
                    <thead>
                        <tr>
                            <th>Method</th>
                            <th>Endpoint Route</th>
                            <th>Description</th>
                            <th>Access Control</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><code>GET</code></td>
                            <td><code>/wp-json/lead-management/v1/analytics</code></td>
                            <td>Aggregated KPI cards, status counts, conversion rate, trends</td>
                            <td>Authenticated / Demo Token</td>
                        </tr>
                        <tr>
                            <td><code>GET</code></td>
                            <td><code>/wp-json/lead-management/v1/leads</code></td>
                            <td>Fetch paginated, searchable, filterable list of leads</td>
                            <td>Authenticated / Demo Token</td>
                        </tr>
                        <tr>
                            <td><code>POST</code></td>
                            <td><code>/wp-json/lead-management/v1/leads</code></td>
                            <td>Submit / Create new lead with validation &amp; sanitization</td>
                            <td>Public (Honeypot protected)</td>
                        </tr>
                        <tr>
                            <td><code>GET</code></td>
                            <td><code>/wp-json/lead-management/v1/leads/{id}</code></td>
                            <td>Retrieve single lead details &amp; notes history</td>
                            <td>Authenticated / Demo Token</td>
                        </tr>
                        <tr>
                            <td><code>PUT/PATCH</code></td>
                            <td><code>/wp-json/lead-management/v1/leads/{id}</code></td>
                            <td>Update lead status, details, or append activity notes</td>
                            <td>Authenticated / Demo Token</td>
                        </tr>
                        <tr>
                            <td><code>DELETE</code></td>
                            <td><code>/wp-json/lead-management/v1/leads/{id}</code></td>
                            <td>Delete or trash a lead</td>
                            <td>Admin Only</td>
                        </tr>
                        <tr>
                            <td><code>GET</code></td>
                            <td><code>/wp-json/lead-management/v1/services</code></td>
                            <td>Fetch all active services with pricing &amp; features</td>
                            <td>Public / Authenticated</td>
                        </tr>
                        <tr>
                            <td><code>POST</code></td>
                            <td><code>/wp-json/lead-management/v1/services</code></td>
                            <td>Create a new service offering</td>
                            <td>Admin Only</td>
                        </tr>
                        <tr>
                            <td><code>PUT</code></td>
                            <td><code>/wp-json/lead-management/v1/services/{id}</code></td>
                            <td>Update an existing service offering</td>
                            <td>Admin Only</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        <?php
    }

    /**
     * WordPress Dashboard Widget.
     */
    public static function add_dashboard_widget() {
        wp_add_dashboard_widget(
            'lms_leads_dashboard_widget',
            __( 'Lead Management System — Pipeline Summary', 'lead-management-system' ),
            array( __CLASS__, 'render_dashboard_widget' )
        );
    }

    public static function render_dashboard_widget() {
        $analytics = LMS_REST_API::calculate_analytics();
        ?>
        <p><strong>Total Active Leads:</strong> <?php echo intval( $analytics['total_leads'] ); ?> | <strong>Pipeline Value:</strong> $<?php echo number_format( (float)$analytics['total_pipeline_value'], 2 ); ?></p>
        <div style="display:flex; justify-content:space-between; margin-top:10px;">
            <span>🔵 New: <strong><?php echo intval( $analytics['by_status']['new'] ?? 0 ); ?></strong></span>
            <span>🟡 In Progress: <strong><?php echo intval( $analytics['by_status']['in_progress'] ?? 0 ); ?></strong></span>
            <span>🟢 Converted: <strong><?php echo intval( $analytics['by_status']['converted'] ?? 0 ); ?></strong></span>
        </div>
        <p style="margin-top:15px;">
            <a href="<?php echo esc_url( admin_url( 'edit.php?post_type=' . LMS_CPT::POST_TYPE_LEAD ) ); ?>" class="button button-small">View All Leads &rarr;</a>
        </p>
        <?php
    }
}
