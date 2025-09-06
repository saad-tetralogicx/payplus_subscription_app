<?php

namespace App\Jobs;

use App\Http\Controllers\PricingImportExportController;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class PricingImportExportJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public $session;
    public $pricing_import_file_id;
    public function __construct($session,$pricing_import_file_id)
    {
        $this->session = $session;
        $this->pricing_import_file_id = $pricing_import_file_id;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        $session = $this->session;
        $pricing_import_file_id = $this->pricing_import_file_id;

        $pricing_import_controller = new PricingImportExportController();
        $pricing_import_controller->savePricingImportCsvDataIntoDatabase($session, $pricing_import_file_id);
    }
}
