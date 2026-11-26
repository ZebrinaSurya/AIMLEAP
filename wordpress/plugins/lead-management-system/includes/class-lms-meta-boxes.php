<?php
/**
 * Custom Meta Boxes for Leads and Services in WP-Admin.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class LMS_Meta_Boxes {

    /**
     * Initialize meta boxes.
     */
    public static function init() {
        add_action( 'add_meta_boxes', array( __CLASS__, 'add_meta_boxes' ) );
        add_action( 'save_post', array( __CLASS__, 'save_lead_meta' ) );
        add_action( 'save_post', array( __CLASS__, 'save_service_meta' ) );
    }

    /**
     * Register meta boxes.
     */
    public static function add_meta_boxes() {
        // Meta boxes for Leads
        add_meta_box(
            'lms_lead_details_mb',
            __( 'Lead Information & Contact Details', 'lead-management-system' ),
            array( __CLASS__, 'render_lead_details_mb' ),
            LMS_CPT::POST_TYPE_LEAD,
            'normal',
            'high'
        );

        add_meta_box(
            'lms_lead_status_mb',
            __( 'Lead Status & Pipeline Value', 'lead-management-system' ),
            array( __CLASS__, 'render_lead_status_mb' ),
            LMS_CPT::POST_TYPE_LEAD,
            'side',
            'high'
        );

        add_meta_box(
            'lms_lead_notes_mb',
            __( 'Activity & Internal Notes Log', 'lead-management-system' ),
            array( __CLASS__, 'render_lead_notes_mb' ),
            LMS_CPT::POST_TYPE_LEAD,
            'normal',
            'default'
        );

        // Meta box for Services
        add_meta_box(
            'lms_service_details_mb',
            __( 'Service Pricing & Specifications', 'lead-management-system' ),
            array( __CLASS__, 'render_service_details_mb' ),
            LMS_CPT::POST_TYPE_SERVICE,
            'normal',
            'high'
        );
    }

    /**
     * Render Lead Details Meta Box.
     */
    public static function render_lead_details_mb( $post ) {
        wp_nonce_field( 'lms_lead_meta_nonce_action', 'lms_lead_meta_nonce' );

        $email       = get_post_meta( $post->ID, '_lead_email', true );
        $phone       = get_post_meta( $post->ID, '_lead_phone', true );
        $company     = get_post_meta( $post->ID, '_lead_company', true );
        $service_id  = get_post_meta( $post->ID, '_lead_service_id', true );
        $source      = get_post_meta( $post->ID, '_lead_source', true );

        // Fetch all active services for dropdown
        $services = get_posts( array(
            'post_type'      => LMS_CPT::POST_TYPE_SERVICE,
            'posts_per_page' => -1,
            'post_status'    => 'publish',
            'orderby'        => 'title',
            'order'          => 'ASC',
        ) );
        ?>
        <table class="form-table">
            <tr>
                <th><label for="lms_lead_email"><?php _e( 'Email Address', 'lead-management-system' ); ?> *</label></th>
                <td>
                    <input type="email" id="lms_lead_email" name="_lead_email" value="<?php echo esc_attr( $email ); ?>" class="regular-text" required />
                </td>
            </tr>
            <tr>
                <th><label for="lms_lead_phone"><?php _e( 'Phone Number', 'lead-management-system' ); ?></label></th>
                <td>
                    <input type="text" id="lms_lead_phone" name="_lead_phone" value="<?php echo esc_attr( $phone ); ?>" class="regular-text" />
                </td>
            </tr>
            <tr>
                <th><label for="lms_lead_company"><?php _e( 'Company / Organization', 'lead-management-system' ); ?></label></th>
                <td>
                    <input type="text" id="lms_lead_company" name="_lead_company" value="<?php echo esc_attr( $company ); ?>" class="regular-text" />
                </td>
            </tr>
            <tr>
                <th><label for="lms_lead_service_id"><?php _e( 'Service Requested', 'lead-management-system' ); ?></label></th>
                <td>
                    <select id="lms_lead_service_id" name="_lead_service_id" class="regular-text">
                        <option value=""><?php _e( '-- Select Service --', 'lead-management-system' ); ?></option>
                        <?php foreach ( $services as $s ) : ?>
                            <option value="<?php echo esc_attr( $s->ID ); ?>" <?php selected( $service_id, $s->ID ); ?>>
                                <?php echo esc_html( $s->post_title ); ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </td>
            </tr>
            <tr>
                <th><label for="lms_lead_source"><?php _e( 'Acquisition Channel / Source', 'lead-management-system' ); ?></label></th>
                <td>
                    <select id="lms_lead_source" name="_lead_source" class="regular-text">
                        <option value="Website Form" <?php selected( $source, 'Website Form' ); ?>>Website Form</option>
                        <option value="LinkedIn" <?php selected( $source, 'LinkedIn' ); ?>>LinkedIn</option>
                        <option value="Referral" <?php selected( $source, 'Referral' ); ?>>Referral</option>
                        <option value="Google Ads" <?php selected( $source, 'Google Ads' ); ?>>Google Ads</option>
                        <option value="Cold Outreach" <?php selected( $source, 'Cold Outreach' ); ?>>Cold Outreach</option>
                    </select>
                </td>
            </tr>
        </table>
        <?php
    }

    /**
     * Render Lead Status Meta Box.
     */
    public static function render_lead_status_mb( $post ) {
        $status          = get_post_meta( $post->ID, '_lead_status', true ) ?: 'new';
        $estimated_value = get_post_meta( $post->ID, '_lead_estimated_value', true );

        $statuses = array(
            'new'         => array( 'label' => __( 'New Lead', 'lead-management-system' ), 'color' => '#3b82f6' ),
            'contacted'   => array( 'label' => __( 'Contacted', 'lead-management-system' ), 'color' => '#8b5cf6' ),
            'in_progress' => array( 'label' => __( 'In Progress', 'lead-management-system' ), 'color' => '#eab308' ),
            'qualified'   => array( 'label' => __( 'Qualified', 'lead-management-system' ), 'color' => '#06b6d4' ),
            'converted'   => array( 'label' => __( 'Converted / Won', 'lead-management-system' ), 'color' => '#22c55e' ),
            'lost'        => array( 'label' => __( 'Lost / Closed', 'lead-management-system' ), 'color' => '#ef4444' ),
        );
        ?>
        <p>
            <label for="lms_lead_status"><strong><?php _e( 'Status:', 'lead-management-system' ); ?></strong></label><br />
            <select id="lms_lead_status" name="_lead_status" style="width:100%; margin-top:5px;">
                <?php foreach ( $statuses as $key => $meta ) : ?>
                    <option value="<?php echo esc_attr( $key ); ?>" <?php selected( $status, $key ); ?>>
                        <?php echo esc_html( $meta['label'] ); ?>
                    </option>
                <?php endforeach; ?>
            </select>
        </p>
        <p>
            <label for="lms_lead_estimated_value"><strong><?php _e( 'Estimated Deal Value ($ USD):', 'lead-management-system' ); ?></strong></label><br />
            <input type="number" step="0.01" min="0" id="lms_lead_estimated_value" name="_lead_estimated_value" value="<?php echo esc_attr( $estimated_value ); ?>" style="width:100%; margin-top:5px;" placeholder="e.g. 5000" />
        </p>
        <?php
    }

    /**
     * Render Lead Notes Log.
     */
    public static function render_lead_notes_mb( $post ) {
        $notes = get_post_meta( $post->ID, '_lead_notes', true );
        if ( ! is_array( $notes ) ) {
            $notes = array();
        }
        ?>
        <div class="lms-notes-container" style="max-height:220px; overflow-y:auto; background:#f9fafb; padding:12px; border:1px solid #e5e7eb; border-radius:6px; margin-bottom:12px;">
            <?php if ( empty( $notes ) ) : ?>
                <p style="color:#6b7280; margin:0; font-style:italic;"><?php _e( 'No activity notes logged yet.', 'lead-management-system' ); ?></p>
            <?php else : ?>
                <ul style="margin:0; padding-left:16px;">
                    <?php foreach ( array_reverse( $notes ) as $item ) : ?>
                        <li style="margin-bottom:8px;">
                            <strong><?php echo esc_html( $item['author'] ?? 'Admin' ); ?></strong>
                            <span style="color:#6b7280; font-size:12px;"> (<?php echo esc_html( $item['date'] ?? '' ); ?>):</span><br />
                            <?php echo nl2br( esc_html( $item['content'] ?? '' ) ); ?>
                        </li>
                    <?php endforeach; ?>
                </ul>
            <?php endif; ?>
        </div>
        <p>
            <label for="lms_new_note"><strong><?php _e( 'Add New Activity Note:', 'lead-management-system' ); ?></strong></label><br />
            <textarea id="lms_new_note" name="_lms_new_note" rows="3" style="width:100%; margin-top:5px;" placeholder="<?php esc_attr_e( 'Type internal notes or follow-up details here...', 'lead-management-system' ); ?>"></textarea>
        </p>
        <?php
    }

    /**
     * Render Service Details Meta Box.
     */
    public static function render_service_details_mb( $post ) {
        wp_nonce_field( 'lms_service_meta_nonce_action', 'lms_service_meta_nonce' );

        $price         = get_post_meta( $post->ID, '_service_price', true );
        $billing_type  = get_post_meta( $post->ID, '_service_billing_type', true ) ?: 'one_time';
        $status        = get_post_meta( $post->ID, '_service_status', true ) ?: 'active';
        $delivery_days = get_post_meta( $post->ID, '_service_delivery_days', true );
        $features      = get_post_meta( $post->ID, '_service_features', true );
        $features_text = is_array( $features ) ? implode( "\n", $features ) : (string) $features;
        ?>
        <table class="form-table">
            <tr>
                <th><label for="lms_service_price"><?php _e( 'Base Price ($ USD)', 'lead-management-system' ); ?> *</label></th>
                <td>
                    <input type="number" step="0.01" min="0" id="lms_service_price" name="_service_price" value="<?php echo esc_attr( $price ); ?>" class="regular-text" placeholder="1500" required />
                </td>
            </tr>
            <tr>
                <th><label for="lms_service_billing_type"><?php _e( 'Billing Structure', 'lead-management-system' ); ?></label></th>
                <td>
                    <select id="lms_service_billing_type" name="_service_billing_type" class="regular-text">
                        <option value="one_time" <?php selected( $billing_type, 'one_time' ); ?>>One-time Project</option>
                        <option value="monthly" <?php selected( $billing_type, 'monthly' ); ?>>Monthly Retainer</option>
                        <option value="hourly" <?php selected( $billing_type, 'hourly' ); ?>>Hourly Rate</option>
                        <option value="fixed" <?php selected( $billing_type, 'fixed' ); ?>>Fixed Milestone</option>
                    </select>
                </td>
            </tr>
            <tr>
                <th><label for="lms_service_status"><?php _e( 'Service Status', 'lead-management-system' ); ?></label></th>
                <td>
                    <select id="lms_service_status" name="_service_status" class="regular-text">
                        <option value="active" <?php selected( $status, 'active' ); ?>>Active (Accepting Leads)</option>
                        <option value="inactive" <?php selected( $status, 'inactive' ); ?>>Inactive (Archived)</option>
                    </select>
                </td>
            </tr>
            <tr>
                <th><label for="lms_service_delivery_days"><?php _e( 'Estimated Delivery (Days)', 'lead-management-system' ); ?></label></th>
                <td>
                    <input type="number" min="1" id="lms_service_delivery_days" name="_service_delivery_days" value="<?php echo esc_attr( $delivery_days ); ?>" class="regular-text" placeholder="14" />
                </td>
            </tr>
            <tr>
                <th><label for="lms_service_features"><?php _e( 'Key Deliverables / Features', 'lead-management-system' ); ?></label></th>
                <td>
                    <textarea id="lms_service_features" name="_service_features" rows="5" class="large-text" placeholder="<?php esc_attr_e( "Responsive Web Design\nSEO Optimization\nHeadless API Integration", 'lead-management-system' ); ?>"><?php echo esc_textarea( $features_text ); ?></textarea>
                    <p class="description"><?php _e( 'Enter each deliverable or highlight on a separate line.', 'lead-management-system' ); ?></p>
                </td>
            </tr>
        </table>
        <?php
    }

    /**
     * Save Lead Meta.
     */
    public static function save_lead_meta( $post_id ) {
        if ( ! isset( $_POST['lms_lead_meta_nonce'] ) || ! wp_verify_nonce( $_POST['lms_lead_meta_nonce'], 'lms_lead_meta_nonce_action' ) ) {
            return;
        }

        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
            return;
        }

        if ( ! current_user_can( 'edit_post', $post_id ) ) {
            return;
        }

        if ( isset( $_POST['_lead_email'] ) ) {
            update_post_meta( $post_id, '_lead_email', sanitize_email( wp_unslash( $_POST['_lead_email'] ) ) );
        }

        if ( isset( $_POST['_lead_phone'] ) ) {
            update_post_meta( $post_id, '_lead_phone', sanitize_text_field( wp_unslash( $_POST['_lead_phone'] ) ) );
        }

        if ( isset( $_POST['_lead_company'] ) ) {
            update_post_meta( $post_id, '_lead_company', sanitize_text_field( wp_unslash( $_POST['_lead_company'] ) ) );
        }

        if ( isset( $_POST['_lead_service_id'] ) ) {
            $sid = absint( $_POST['_lead_service_id'] );
            update_post_meta( $post_id, '_lead_service_id', $sid );
            if ( $sid > 0 ) {
                $service_post = get_post( $sid );
                if ( $service_post ) {
                    update_post_meta( $post_id, '_lead_service_name', sanitize_text_field( $service_post->post_title ) );
                }
            }
        }

        if ( isset( $_POST['_lead_status'] ) ) {
            update_post_meta( $post_id, '_lead_status', sanitize_key( $_POST['_lead_status'] ) );
        }

        if ( isset( $_POST['_lead_estimated_value'] ) ) {
            update_post_meta( $post_id, '_lead_estimated_value', floatval( $_POST['_lead_estimated_value'] ) );
        }

        if ( isset( $_POST['_lead_source'] ) ) {
            update_post_meta( $post_id, '_lead_source', sanitize_text_field( wp_unslash( $_POST['_lead_source'] ) ) );
        }

        // Add new note if entered
        if ( ! empty( $_POST['_lms_new_note'] ) ) {
            $existing_notes = get_post_meta( $post_id, '_lead_notes', true );
            if ( ! is_array( $existing_notes ) ) {
                $existing_notes = array();
            }

            $current_user = wp_get_current_user();
            $author_name  = $current_user->exists() ? $current_user->display_name : 'Admin';

            $existing_notes[] = array(
                'id'      => uniqid( 'note_' ),
                'date'    => current_time( 'Y-m-d H:i' ),
                'author'  => $author_name,
                'content' => sanitize_textarea_field( wp_unslash( $_POST['_lms_new_note'] ) )
            );

            update_post_meta( $post_id, '_lead_notes', $existing_notes );
        }
    }

    /**
     * Save Service Meta.
     */
    public static function save_service_meta( $post_id ) {
        if ( ! isset( $_POST['lms_service_meta_nonce'] ) || ! wp_verify_nonce( $_POST['lms_service_meta_nonce'], 'lms_service_meta_nonce_action' ) ) {
            return;
        }

        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
            return;
        }

        if ( ! current_user_can( 'edit_post', $post_id ) ) {
            return;
        }

        if ( isset( $_POST['_service_price'] ) ) {
            update_post_meta( $post_id, '_service_price', floatval( $_POST['_service_price'] ) );
        }

        if ( isset( $_POST['_service_billing_type'] ) ) {
            update_post_meta( $post_id, '_service_billing_type', sanitize_key( $_POST['_service_billing_type'] ) );
        }

        if ( isset( $_POST['_service_status'] ) ) {
            update_post_meta( $post_id, '_service_status', sanitize_key( $_POST['_service_status'] ) );
        }

        if ( isset( $_POST['_service_delivery_days'] ) ) {
            update_post_meta( $post_id, '_service_delivery_days', absint( $_POST['_service_delivery_days'] ) );
        }

        if ( isset( $_POST['_service_features'] ) ) {
            $raw_lines = explode( "\n", str_replace( "\r", "", wp_unslash( $_POST['_service_features'] ) ) );
            $clean_features = array_values( array_filter( array_map( 'trim', array_map( 'sanitize_text_field', $raw_lines ) ) ) );
            update_post_meta( $post_id, '_service_features', $clean_features );
        }
    }
}
