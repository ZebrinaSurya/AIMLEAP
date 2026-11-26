<?php
/**
 * Plugin Name: Lead Management System (LMS)
 * Plugin URI:  https://github.com/example/wp-react-lead-management
 * Description: Robust headless backend for Lead Management System with Custom Post Types (Leads, Services), custom REST API endpoints, analytics, and role-based access.
 * Version:     1.0.0
 * Author:      Lead Management Engineering Team
 * Author URI:  https://example.com
 * License:     GPL-2.0+
 * Text Domain: lead-management-system
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// Define Plugin Constants
define( 'LMS_VERSION', '1.0.0' );
define( 'LMS_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'LMS_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'LMS_REST_NAMESPACE', 'lead-management/v1' );

/**
 * Main Plugin Class
 */
final class Lead_Management_System {

    /**
     * Single instance of the class.
     *
     * @var Lead_Management_System
     */
    private static $instance = null;

    /**
     * Main Instance.
     */
    public static function instance() {
        if ( is_null( self::$instance ) ) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    /**
     * Constructor.
     */
    private function __construct() {
        $this->includes();
        $this->init_hooks();
    }

    /**
     * Include required core files.
     */
    private function includes() {
        require_once LMS_PLUGIN_DIR . 'includes/class-lms-security.php';
        require_once LMS_PLUGIN_DIR . 'includes/class-lms-cpt.php';
        require_once LMS_PLUGIN_DIR . 'includes/class-lms-meta-boxes.php';
        require_once LMS_PLUGIN_DIR . 'includes/class-lms-admin.php';
        require_once LMS_PLUGIN_DIR . 'includes/class-lms-rest-api.php';
        require_once LMS_PLUGIN_DIR . 'includes/class-lms-sample-data.php';
    }

    /**
     * Initialize WordPress hooks.
     */
    private function init_hooks() {
        // Activation & Deactivation
        register_activation_hook( __FILE__, array( $this, 'activate' ) );
        register_deactivation_hook( __FILE__, array( $this, 'deactivate' ) );

        // CORS support for Headless React
        add_action( 'rest_api_init', array( 'LMS_Security', 'init_cors' ), 15 );
        
        // Initialize Core Components
        add_action( 'plugins_loaded', array( $this, 'init_components' ) );
    }

    /**
     * Initialize subsystems.
     */
    public function init_components() {
        LMS_CPT::init();
        LMS_Meta_Boxes::init();
        LMS_Admin::init();
        LMS_REST_API::init();
    }

    /**
     * Plugin activation callback.
     */
    public function activate() {
        // Register post types and flush rewrite rules
        LMS_CPT::register_post_types();
        flush_rewrite_rules();

        // Seed initial sample data if empty
        LMS_Sample_Data::seed_if_empty();
    }

    /**
     * Plugin deactivation callback.
     */
    public function deactivate() {
        flush_rewrite_rules();
    }
}

/**
 * Start plugin execution.
 */
function lms_lead_management_system() {
    return Lead_Management_System::instance();
}

lms_lead_management_system();
