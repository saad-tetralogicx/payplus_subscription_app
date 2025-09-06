<?php

namespace App\Jobs;

use App\Http\Controllers\PricingImportExportController;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class PricingImportDataIntoChunksJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public $session;
    public $pricing;
    public $mapped_columns;
    public function __construct($session,$pricing,$mapped_columns)
    {
        $this->session = $session;
        $this->pricing = $pricing;
        $this->mapped_columns = $mapped_columns;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        $session = $this->session;
        $pricing = $this->pricing;
        $mapped_columns = $this->mapped_columns;

        $pricing_import_controller = new PricingImportExportController();
        $pricing_import_controller->PricingImportDataIntoChunks($session, $pricing,$mapped_columns);
    }
}
