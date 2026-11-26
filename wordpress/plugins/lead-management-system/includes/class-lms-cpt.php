<?php
/**
 * Register Custom Post Types and Taxonomies.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class LMS_CPT {

    /**
     * Post Type Identifiers
     */
    const POST_TYPE_LEAD    = 'lms_lead';
    const POST_TYPE_SERVICE = 'lms_service';

    /**
     * Taxonomy Identifiers
     */
    const TAX_SERVICE_CATEGORY = 'lms_service_cat';
    const TAX_LEAD_SOURCE      = 'lms_lead_source';

    /**
     * Initialize CPT registration hooks.
     */
    public static function init() {
        add_action( 'init', array( __CLASS__, 'register_post_types' ) );
        add_action( 'init', array( __CLASS__, 'register_taxonomies' ) );
    }

    /**
     * Register Custom Post Types.
     */
    public static function register_post_types() {
        // 1. Leads Custom Post Type
        $lead_labels = array(
            'name'                  => _x( 'Leads', 'Post type general name', 'lead-management-system' ),
            'singular_name'         => _x( 'Lead', 'Post type singular name', 'lead-management-system' ),
            'menu_name'             => _x( 'Leads', 'Admin Menu text', 'lead-management-system' ),
            'name_admin_bar'        => _x( 'Lead', 'Add New on Toolbar', 'lead-management-system' ),
            'add_new'               => __( 'Add New Lead', 'lead-management-system' ),
            'add_new_item'          => __( 'Add New Lead', 'lead-management-system' ),
            'new_item'              => __( 'New Lead', 'lead-management-system' ),
            'edit_item'             => __( 'Edit Lead', 'lead-management-system' ),
            'view_item'             => __( 'View Lead', 'lead-management-system' ),
            'all_items'             => __( 'All Leads', 'lead-management-system' ),
            'search_items'          => __( 'Search Leads', 'lead-management-system' ),
            'parent_item_colon'     => __( 'Parent Leads:', 'lead-management-system' ),
            'not_found'             => __( 'No leads found.', 'lead-management-system' ),
            'not_found_in_trash'    => __( 'No leads found in Trash.', 'lead-management-system' ),
        );

        $lead_args = array(
            'labels'             => $lead_labels,
            'public'             => false,
            'publicly_queryable' => false,
            'show_ui'            => true,
            'show_in_menu'       => 'lms-dashboard', // Grouped under our LMS main menu
            'query_var'          => false,
            'rewrite'            => false,
            'capability_type'    => 'post',
            'has_archive'        => false,
            'hierarchical'       => false,
            'menu_position'      => 26,
            'supports'           => array( 'title', 'editor' ),
            'show_in_rest'       => true,
            'rest_base'          => 'lms_leads',
        );

        register_post_type( self::POST_TYPE_LEAD, $lead_args );

        // 2. Services Custom Post Type
        $service_labels = array(
            'name'                  => _x( 'Services', 'Post type general name', 'lead-management-system' ),
            'singular_name'         => _x( 'Service', 'Post type singular name', 'lead-management-system' ),
            'menu_name'             => _x( 'Services', 'Admin Menu text', 'lead-management-system' ),
            'name_admin_bar'        => _x( 'Service', 'Add New on Toolbar', 'lead-management-system' ),
            'add_new'               => __( 'Add New Service', 'lead-management-system' ),
            'add_new_item'          => __( 'Add New Service', 'lead-management-system' ),
            'new_item'              => __( 'New Service', 'lead-management-system' ),
            'edit_item'             => __( 'Edit Service', 'lead-management-system' ),
            'view_item'             => __( 'View Service', 'lead-management-system' ),
            'all_items'             => __( 'All Services', 'lead-management-system' ),
            'search_items'          => __( 'Search Services', 'lead-management-system' ),
            'not_found'             => __( 'No services found.', 'lead-management-system' ),
            'not_found_in_trash'    => __( 'No services found in Trash.', 'lead-management-system' ),
        );

        $service_args = array(
            'labels'             => $service_labels,
            'public'             => true,
            'publicly_queryable' => true,
            'show_ui'            => true,
            'show_in_menu'       => 'lms-dashboard',
            'query_var'          => true,
            'rewrite'            => array( 'slug' => 'services' ),
            'capability_type'    => 'post',
            'has_archive'        => true,
            'hierarchical'       => false,
            'menu_position'      => 27,
            'supports'           => array( 'title', 'editor', 'thumbnail' ),
            'show_in_rest'       => true,
            'rest_base'          => 'lms_services',
        );

        register_post_type( self::POST_TYPE_SERVICE, $service_args );
    }

    /**
     * Register custom taxonomies.
     */
    public static function register_taxonomies() {
        // Service Categories
        register_taxonomy(
            self::TAX_SERVICE_CATEGORY,
            self::POST_TYPE_SERVICE,
            array(
                'label'             => __( 'Service Categories', 'lead-management-system' ),
                'rewrite'           => array( 'slug' => 'service-category' ),
                'hierarchical'      => true,
                'show_admin_column' => true,
                'show_in_rest'      => true,
            )
        );

        // Lead Sources
        register_taxonomy(
            self::TAX_LEAD_SOURCE,
            self::POST_TYPE_LEAD,
            array(
                'label'             => __( 'Lead Sources', 'lead-management-system' ),
                'rewrite'           => array( 'slug' => 'lead-source' ),
                'hierarchical'      => false,
                'show_admin_column' => true,
                'show_in_rest'      => true,
            )
        );
    }
}
