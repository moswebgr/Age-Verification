<?php
/**
 * Plugin Name: AgeVerify — Privacy-first Age Verification
 * Description: Adds the AgeVerify hosted verification button to WordPress pages using a shortcode.
 * Version: 0.1.0
 * Requires at least: 6.2
 * Requires PHP: 8.0
 * Author: MosWeb
 * License: GPL-2.0-or-later
 * Text Domain: ageverify
 */

if (!defined('ABSPATH')) {
    exit;
}

final class AgeVerify_WordPress_Plugin {
    const OPTION = 'ageverify_settings';

    public function __construct() {
        add_action('admin_menu', array($this, 'admin_menu'));
        add_action('admin_init', array($this, 'register_settings'));
        add_action('wp_enqueue_scripts', array($this, 'register_assets'));
        add_shortcode('age_verify', array($this, 'render_shortcode'));
    }

    public function admin_menu() {
        add_options_page(
            __('AgeVerify', 'ageverify'),
            __('AgeVerify', 'ageverify'),
            'manage_options',
            'ageverify',
            array($this, 'settings_page')
        );
    }

    public function register_settings() {
        register_setting('ageverify_settings_group', self::OPTION, array(
            'type' => 'array',
            'sanitize_callback' => array($this, 'sanitize_settings'),
            'default' => array(),
        ));

        add_settings_section(
            'ageverify_main',
            __('Connection settings', 'ageverify'),
            function () {
                echo '<p>' . esc_html__('Connect this WordPress site to your AgeVerify service.', 'ageverify') . '</p>';
            },
            'ageverify'
        );

        add_settings_field('api_base_url', __('API base URL', 'ageverify'), array($this, 'field_api_url'), 'ageverify', 'ageverify_main');
        add_settings_field('app_id', __('Public application ID', 'ageverify'), array($this, 'field_app_id'), 'ageverify', 'ageverify_main');
    }

    public function sanitize_settings($input) {
        $url = isset($input['api_base_url']) ? esc_url_raw(trim($input['api_base_url'])) : '';
        $app_id = isset($input['app_id']) ? sanitize_text_field($input['app_id']) : '';
        if ($url && !wp_http_validate_url($url)) {
            add_settings_error(self::OPTION, 'invalid_url', __('Enter a valid API URL.', 'ageverify'));
            $url = '';
        }
        if ($url && wp_parse_url($url, PHP_URL_SCHEME) !== 'https' && wp_parse_url($url, PHP_URL_HOST) !== 'localhost') {
            add_settings_error(self::OPTION, 'https_required', __('HTTPS is required except for localhost development.', 'ageverify'));
            $url = '';
        }
        return array('api_base_url' => untrailingslashit($url), 'app_id' => $app_id);
    }

    private function settings() {
        $value = get_option(self::OPTION, array());
        return is_array($value) ? $value : array();
    }

    public function field_api_url() {
        $s = $this->settings();
        printf('<input class="regular-text" type="url" name="%1$s[api_base_url]" value="%2$s" placeholder="https://verify.example" required />',
            esc_attr(self::OPTION), esc_attr($s['api_base_url'] ?? ''));
    }

    public function field_app_id() {
        $s = $this->settings();
        printf('<input class="regular-text" type="text" name="%1$s[app_id]" value="%2$s" required />',
            esc_attr(self::OPTION), esc_attr($s['app_id'] ?? ''));
    }

    public function settings_page() {
        if (!current_user_can('manage_options')) {
            return;
        }
        echo '<div class="wrap"><h1>' . esc_html__('AgeVerify', 'ageverify') . '</h1>';
        echo '<form method="post" action="options.php">';
        settings_fields('ageverify_settings_group');
        do_settings_sections('ageverify');
        submit_button();
        echo '</form><p>' . esc_html__('Add [age_verify] to a page or post to show the verification button.', 'ageverify') . '</p></div>';
    }

    public function register_assets() {
        $sdk_file = plugin_dir_path(__FILE__) . 'assets/ageverify-sdk.js';
        $wp_file = plugin_dir_path(__FILE__) . 'assets/ageverify.js';
        wp_register_script(
            'ageverify-sdk',
            plugins_url('assets/ageverify-sdk.js', __FILE__),
            array(),
            file_exists($sdk_file) ? (string) filemtime($sdk_file) : '0.1.0',
            array('in_footer' => true)
        );
        wp_register_script(
            'ageverify-wordpress',
            plugins_url('assets/ageverify.js', __FILE__),
            array('ageverify-sdk'),
            file_exists($wp_file) ? (string) filemtime($wp_file) : '0.1.0',
            array('in_footer' => true)
        );
    }

    public function render_shortcode($atts) {
        $settings = $this->settings();
        $api_url = $settings['api_base_url'] ?? '';
        $app_id = $settings['app_id'] ?? '';
        if (!$api_url || !$app_id) {
            if (current_user_can('manage_options')) {
                return '<p>' . esc_html__('AgeVerify is not configured. Open Settings → AgeVerify.', 'ageverify') . '</p>';
            }
            return '';
        }

        $atts = shortcode_atts(array(
            'minimum_age' => '18',
            'purpose' => 'social-platform-access',
            'jurisdiction' => 'EU',
            'label' => __('Verify my age', 'ageverify'),
        ), $atts, 'age_verify');

        $minimum_age = absint($atts['minimum_age']);
        if ($minimum_age < 1 || $minimum_age > 120) {
            return '';
        }

        wp_enqueue_script('ageverify-wordpress');
        $config = array(
            'apiBaseUrl' => $api_url,
            'appId' => $app_id,
            'allowedAuthOrigins' => array(untrailingslashit($api_url)),
        );
        wp_add_inline_script('ageverify-wordpress', 'window.AgeVerifyWordPressConfig = ' . wp_json_encode($config) . ';', 'before');

        $id = wp_unique_id('ageverify-');
        $label = sanitize_text_field($atts['label']);
        $purpose = sanitize_text_field($atts['purpose']);
        $jurisdiction = sanitize_text_field($atts['jurisdiction']);

        return sprintf(
            '<div class="ageverify-wordpress" id="%1$s"><button type="button" class="ageverify-start" data-minimum-age="%2$d" data-purpose="%3$s" data-jurisdiction="%4$s">%5$s</button><p class="ageverify-status" role="status" aria-live="polite"></p></div>',
            esc_attr($id),
            $minimum_age,
            esc_attr($purpose),
            esc_attr($jurisdiction),
            esc_html($label)
        );
    }
}

new AgeVerify_WordPress_Plugin();
