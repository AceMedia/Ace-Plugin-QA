<?php
/**
 * Plugin Name: Ace QA Fixture
 * Description: A minimal plugin that proves the shared QA workflow runs end to end.
 * Version: 1.0.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * License: GPLv2 or later
 * Text Domain: ace-qa-fixture
 */

defined( 'ABSPATH' ) || exit;

register_activation_hook( __FILE__, function () {
	add_option( 'ace_qa_fixture_version', '1.0.0' );
} );

add_action( 'rest_api_init', function () {
	register_rest_route( 'ace-qa-fixture/v1', '/ping', array(
		'methods'             => 'GET',
		'permission_callback' => '__return_true',
		'callback'            => function () {
			return array( 'ok' => true );
		},
	) );
} );
